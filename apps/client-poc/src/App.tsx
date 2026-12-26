import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { CreateNotificationInput, Priority } from "@relcast/notification-contracts";
import { api, type DashboardData, type InboxItem } from "./api";
import { getPlatform, getStoredInstallationId, registerForPush, unregisterPush } from "./push";

const platform = getPlatform();

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export default function App() {
  const [tab, setTab] = useState<"device" | "sender" | "activity">("device");
  const [userId, setUserId] = useState(localStorage.getItem("relcast:poc:user") || "tester-1");
  const [installationId, setInstallationId] = useState(getStoredInstallationId());
  const restoreAtLaunch = useRef(Boolean(getStoredInstallationId()));
  const restoreStarted = useRef(false);
  const [permission, setPermission] = useState("unknown");
  const [pushStatus, setPushStatus] = useState("Not registered");
  const [error, setError] = useState("");
  const [adminToken, setAdminToken] = useState("");
  const [targetUserId, setTargetUserId] = useState("tester-1");
  const [title, setTitle] = useState("Relcast test notification");
  const [body, setBody] = useState("This is a test push from Relcast.");
  const [priority, setPriority] = useState<Priority>("urgent");
  const [interval, setInterval] = useState(20);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [expires, setExpires] = useState(5);
  const [sending, setSending] = useState(false);
  const [sendMessage, setSendMessage] = useState("");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [inbox, setInbox] = useState<InboxItem[]>([]);
  const [received, setReceived] = useState<{ title: string; body: string; at: string } | null>(null);

  useEffect(() => {
    localStorage.setItem("relcast:poc:user", userId);
  }, [userId]);

  const refresh = useCallback(async () => {
    try {
      const [nextDashboard, nextInbox] = await Promise.all([
        api.dashboard(),
        api.inbox(userId)
      ]);
      setDashboard(nextDashboard);
      setInbox(nextInbox.items);
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : String(refreshError));
    }
  }, [userId]);

  useEffect(() => {
    if (!restoreAtLaunch.current || restoreStarted.current) return;
    restoreStarted.current = true;
    setPushStatus("Restoring registered device…");

    void registerForPush(
      async (fid) => {
        setInstallationId(fid);
        setPermission("granted");
        setPushStatus("Registered with Firebase");
        try {
          await api.registerDevice({
            userId,
            installationId: fid,
            platform,
            permissionStatus: "granted"
          });
          await refresh();
        } catch (restoreError) {
          setError(restoreError instanceof Error ? restoreError.message : String(restoreError));
        }
      },
      async (eventType, notificationId) => {
        const fid = getStoredInstallationId();
        if (!fid) return;

        if (eventType === "received") {
          setReceived({
            title: "Foreground push received",
            body: notificationId || "Notification event received",
            at: new Date().toISOString()
          });
        }

        await api.recordEvent({
          userId,
          installationId: fid,
          eventType,
          notificationId: notificationId || undefined
        }).catch((eventError) => {
          setError(eventError instanceof Error ? eventError.message : String(eventError));
        });
        await refresh();
      }
    ).catch((restoreError) => {
      setPushStatus("Push registration needs attention");
      setError(restoreError instanceof Error ? restoreError.message : String(restoreError));
    });
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 4000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    const notificationId = new URLSearchParams(window.location.search).get("notificationId");
    const fid = getStoredInstallationId();
    if (!notificationId || !fid) return;

    void api.recordEvent({
      userId,
      installationId: fid,
      eventType: "opened",
      notificationId
    }).then(() => refresh()).catch((eventError) => {
      setError(eventError instanceof Error ? eventError.message : String(eventError));
    });

    const url = new URL(window.location.href);
    url.searchParams.delete("notificationId");
    window.history.replaceState({}, "", url);
  }, [userId, refresh]);

  const register = async () => {
    setError("");
    setPushStatus("Registering…");
    try {
      const testUser = userId.trim();
      if (!testUser) throw new Error("Enter a test user ID.");

      await registerForPush(
        async (fid) => {
          setInstallationId(fid);
          setPermission("granted");
          setPushStatus("Registered with Firebase");
          try {
            await api.registerDevice({
              userId: testUser,
              installationId: fid,
              platform,
              permissionStatus: "granted"
            });
            await refresh();
          } catch (registerError) {
            setError(registerError instanceof Error ? registerError.message : String(registerError));
          }
        },
        async (eventType, notificationId) => {
          const fid = getStoredInstallationId();
          if (eventType === "received") {
            setReceived({
              title: "Foreground push received",
              body: notificationId || "Notification event received",
              at: new Date().toISOString()
            });
          }
          if (fid) {
            await api.recordEvent({
              userId: testUser,
              installationId: fid,
              eventType,
              notificationId: notificationId || undefined
            }).catch((eventError) => {
              setError(eventError instanceof Error ? eventError.message : String(eventError));
            });
          }
          await refresh();
        }
      );
    } catch (registerError) {
      setPushStatus("Registration failed");
      setError(registerError instanceof Error ? registerError.message : String(registerError));
    }
  };

  const unregister = async () => {
    setError("");
    try {
      const fid = getStoredInstallationId();
      await unregisterPush();
      if (fid) {
        await api.unregisterDevice({ userId, installationId: fid }).catch(() => undefined);
      }
      localStorage.removeItem("relcast:poc:fid");
      setInstallationId("");
      setPushStatus("Unregistered");
    } catch (unregisterError) {
      setError(unregisterError instanceof Error ? unregisterError.message : String(unregisterError));
    }
  };

  const acknowledge = async (item: InboxItem) => {
    const fid = getStoredInstallationId();
    if (!fid) {
      setError("Register this device before acknowledging.");
      return;
    }

    try {
      await api.acknowledge(item.id, { userId, installationId: fid });
      await refresh();
    } catch (ackError) {
      setError(ackError instanceof Error ? ackError.message : String(ackError));
    }
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setSendMessage("");

    const input: CreateNotificationInput = {
      targetUserId: targetUserId.trim() || "*",
      title,
      body,
      priority,
      reminderIntervalSeconds: interval,
      maxAttempts,
      expiresInMinutes: expires
    };

    try {
      const result = await api.send(adminToken, input);
      setSendMessage("Created " + result.id + " for " + result.recipients + " user(s).");
      await refresh();
    } catch (sendError) {
      setSendMessage(sendError instanceof Error ? sendError.message : String(sendError));
    } finally {
      setSending(false);
    }
  };

  const pending = useMemo(() => inbox.filter((item) => item.state === "pending"), [inbox]);

  return (
    <div className="shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark">R</span>
          <span>RELCAST <small>NOTIFICATION POC</small></span>
        </a>
        <div className="top-state">
          <span className={dashboard?.firebaseConfigured ? "dot good" : "dot"} />
          {dashboard?.firebaseConfigured ? "Firebase ready" : "Firebase not configured"}
          <span className="platform">{platform.toUpperCase()}</span>
        </div>
      </header>

      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">DELIVERY EXPERIMENT</p>
            <h1>Push. Observe. Acknowledge.</h1>
            <p className="muted">Test browser, Android and iOS notification behavior without the full Relcast data model.</p>
          </div>
          <div className="pending-count"><strong>{pending.length}</strong><span>pending for this user</span></div>
        </section>

        <nav className="tabs">
          <button className={tab === "device" ? "active" : ""} onClick={() => setTab("device")}>Device</button>
          <button className={tab === "sender" ? "active" : ""} onClick={() => setTab("sender")}>Sender</button>
          <button className={tab === "activity" ? "active" : ""} onClick={() => setTab("activity")}>Activity</button>
        </nav>

        {tab === "device" && (
          <section className="grid two">
            <article className="panel">
              <p className="eyebrow">01 / INSTALLATION</p>
              <h2>Register this device</h2>
              <label>Test user ID</label>
              <input value={userId} onChange={(event) => setUserId(event.target.value)} placeholder="tester-1" />
              <div className="actions">
                <button className="primary" onClick={register}>Enable push</button>
                <button className="secondary" onClick={unregister} disabled={!installationId}>Unregister</button>
              </div>
              <div className="detail"><span>Status</span><strong>{pushStatus}</strong></div>
              <div className="detail"><span>Permission</span><strong>{permission}</strong></div>
              <div className="detail"><span>Firebase Installation ID</span><strong>{installationId ? "…" + installationId.slice(-8) : "Not registered"}</strong></div>
              <p className="hint">The complete installation ID is never shown in this page.</p>
              {error && <p className="message error">{error}</p>}
            </article>

            <article className="panel">
              <p className="eyebrow">02 / RECIPIENT</p>
              <h2>Notification inbox</h2>
              {received && (
                <div className="received">
                  <strong>{received.title}</strong>
                  <p>{received.body}</p>
                  <small>{formatDate(received.at)}</small>
                </div>
              )}
              <div className="inbox">
                {inbox.length === 0 && <p className="empty">No notifications for this user yet.</p>}
                {inbox.map((item) => (
                  <div className="inbox-item" key={item.id}>
                    <div className="item-head">
                      <strong>{item.title}</strong>
                      <span className={"state " + item.state}>{item.state}</span>
                    </div>
                    <p>{item.body}</p>
                    <small>{formatDate(item.createdAt)} · {item.priority} · {item.attemptsSent} send round(s)</small>
                    {item.state === "pending" && <button className="ack" onClick={() => void acknowledge(item)}>Acknowledge</button>}
                  </div>
                ))}
              </div>
            </article>
          </section>
        )}

        {tab === "sender" && (
          <section className="grid two">
            <article className="panel">
              <p className="eyebrow">03 / DISPATCH</p>
              <h2>Send a test notification</h2>
              <form onSubmit={send}>
                <label>POC admin token</label>
                <input type="password" value={adminToken} onChange={(event) => setAdminToken(event.target.value)} autoComplete="off" />
                <label>Target user ID <span className="hint-inline">Use * for all registered test users</span></label>
                <input value={targetUserId} onChange={(event) => setTargetUserId(event.target.value)} />
                <label>Title</label>
                <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} required />
                <label>Message</label>
                <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={3} maxLength={500} required />
                <div className="form-grid">
                  <div>
                    <label>Priority</label>
                    <select value={priority} onChange={(event) => setPriority(event.target.value as Priority)}>
                      <option value="normal">Normal</option>
                      <option value="urgent">Urgent</option>
                      <option value="critical">Critical (test label)</option>
                    </select>
                  </div>
                  <div><label>Reminder interval (sec)</label><input type="number" min={5} max={3600} value={interval} onChange={(event) => setInterval(Number(event.target.value))} /></div>
                  <div><label>Maximum sends</label><input type="number" min={1} max={10} value={maxAttempts} onChange={(event) => setMaxAttempts(Number(event.target.value))} /></div>
                  <div><label>Expiry (minutes)</label><input type="number" min={1} max={1440} value={expires} onChange={(event) => setExpires(Number(event.target.value))} /></div>
                </div>
                <button className="primary full" type="submit" disabled={sending}>{sending ? "Sending…" : "Send notification"}</button>
              </form>
              {sendMessage && <p className="message">{sendMessage}</p>}
              <p className="hint">Each repeat is a reminder round. It stops at acknowledgment, the send limit, or expiry.</p>
            </article>

            <article className="panel">
              <p className="eyebrow">04 / RECENT ACTIVITY</p>
              <h2>Delivery events</h2>
              <Activity dashboard={dashboard} />
            </article>
          </section>
        )}

        {tab === "activity" && (
          <section className="panel">
            <div className="section-head">
              <div><p className="eyebrow">05 / OBSERVABILITY</p><h2>POC dashboard</h2></div>
              <button className="secondary" onClick={() => void refresh()}>Refresh</button>
            </div>
            <div className="stats">
              <Metric label="Devices" value={dashboard?.devices.filter((device) => device.active).length ?? "—"} />
              <Metric label="Notifications" value={dashboard?.notifications.length ?? "—"} />
              <Metric label="Acknowledged" value={dashboard?.notifications.reduce((sum, item) => sum + item.acknowledged, 0) ?? "—"} />
              <Metric label="Send attempts" value={dashboard?.attempts.length ?? "—"} />
            </div>
            <Table title="Registered devices">
              <thead><tr><th>User</th><th>Platform</th><th>Permission</th><th>FID suffix</th><th>Last seen</th></tr></thead>
              <tbody>
                {(dashboard?.devices || []).map((device, index) => (
                  <tr key={device.userId + device.installationSuffix + index}>
                    <td>{device.userId}</td><td>{device.platform}</td><td>{device.permissionStatus}</td>
                    <td>…{device.installationSuffix}</td><td>{formatDate(device.lastSeenAt)}</td>
                  </tr>
                ))}
                {dashboard?.devices.length === 0 && <tr><td colSpan={5}>No devices registered.</td></tr>}
              </tbody>
            </Table>
            <Table title="Notifications">
              <thead><tr><th>Title</th><th>Target</th><th>Priority</th><th>Acknowledged</th><th>Pending</th></tr></thead>
              <tbody>
                {(dashboard?.notifications || []).map((item) => (
                  <tr key={item.id}><td>{item.title}</td><td>{item.targetUserId}</td><td>{item.priority}</td><td>{item.acknowledged}/{item.recipients}</td><td>{item.pending}</td></tr>
                ))}
                {dashboard?.notifications.length === 0 && <tr><td colSpan={5}>No notifications sent.</td></tr>}
              </tbody>
            </Table>
            <Table title="Recent send attempts">
              <thead><tr><th>User</th><th>Platform</th><th>Round</th><th>Result</th><th>Time</th></tr></thead>
              <tbody>
                {(dashboard?.attempts || []).slice(0, 30).map((item) => (
                  <tr key={item.id}><td>{item.userId}</td><td>{item.platform}</td><td>{item.attemptNumber}</td><td>{item.status}{item.errorCode ? " · " + item.errorCode : ""}</td><td>{formatDate(item.createdAt)}</td></tr>
                ))}
                {dashboard?.attempts.length === 0 && <tr><td colSpan={5}>No attempts yet.</td></tr>}
              </tbody>
            </Table>
          </section>
        )}

        <footer><span>RELCAST / NOTIFICATION POC</span><span>Provider acceptance ≠ display ≠ acknowledgment</span></footer>
      </main>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong></div>;
}

function Table({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <h3>{title}</h3>
      <div className="table-wrap"><table>{children}</table></div>
    </>
  );
}

function Activity({ dashboard }: { dashboard: DashboardData | null }) {
  if (!dashboard) return <p className="empty">Waiting for server…</p>;

  const rows = [
    ...dashboard.attempts.slice(0, 10).map((item) => ({
      id: "attempt-" + item.id,
      type: item.status,
      user: item.userId,
      platform: item.platform,
      at: item.createdAt
    })),
    ...dashboard.events.slice(0, 10).map((item) => ({
      id: "event-" + item.id,
      type: item.eventType,
      user: item.userId,
      platform: item.platform,
      at: item.createdAt
    }))
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 16);

  if (!rows.length) return <p className="empty">No events yet.</p>;

  return (
    <div className="activity">
      {rows.map((row) => (
        <div className="activity-row" key={row.id}>
          <span className="activity-dot" />
          <div><strong>{row.type.replaceAll("_", " ")}</strong><small>{row.user} · {row.platform}</small></div>
          <time>{formatDate(row.at)}</time>
        </div>
      ))}
    </div>
  );
}