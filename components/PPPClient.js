'use client';

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Layout from "./Layout";
import { getSessionId, startActivityTracker, trackPageView } from "../lib/tracker";
let i = "https://www.goodcitizens.com.au/";
let l = "ppp-screen";
function LoadingCircle() {
  return <span className="loading-circle" aria-hidden="true" />;
}
function CloseButton({ className, label = "Close", onClick }) {
  return <button type="button" className={className ? `close ${className}` : "close"} aria-label={label} onClick={onClick}><span className="close-icon" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 1l8 8M9 1L1 9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg></span><span className="close-label">Close</span></button>;
}
function CopyIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><rect x="2" y="2" width="13" height="13" rx="2" ry="2" /></svg>;
}
function CopyButton(e) {
  let {
    text: n
  } = e;
  let [s, i] = useState(false);
  async function l() {
    let e = String(n ?? "").trim();
    if (e) {
      try {
        await navigator.clipboard.writeText(e);
        i(true);
        window.setTimeout(() => i(false), 1500);
      } catch (e) {}
    }
  }
  let r = !!String(n ?? "").trim();
  return <button type="button" className={`copy-btn${s ? " copied" : ""}`} onClick={l} disabled={!r} aria-label={s ? "Copied" : "Copy"}><span className="copy-btn-label">Copy</span><CopyIcon /></button>;
}
function MicIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V7a3 3 0 0 0-6 0v4a3 3 0 0 0 3 3z" fill="none" stroke="currentColor" strokeWidth="1.75" /><path d="M7 11v1a5 5 0 0 0 10 0v-1" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" /><path d="M12 17v3M9 20h6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" /></svg>;
}
function NotebookIcon() {
  return <svg className="book" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 79.48 36.26" aria-hidden="true"><path fill="currentColor" d="M79.41,32.42l-2.04-2.96c.11-.03.21-.1.26-.21.06-.14.04-.3-.06-.42l-1.96-2.29c.27.03.55.06.8.09.16.02.32-.06.4-.2s.06-.32-.04-.45l-4.71-5.91c.32-.03.64-.07.96-.09.16-.01.3-.12.35-.27.05-.15.01-.32-.11-.43-2.57-2.38-9.41-10.1-9.48-10.18-.07-.08-.16-.12-.27-.13-7.95-.73-20.3,9.48-23.36,16.03-.73-6.03-2.79-11.38-4.49-14.93-2.36-4.93-4.88-8.3-6.33-9.46-.17-.13-.41-.11-.55.05-.6.68-4.66,5.71-6.61,9.36-2.24-.84-4.27-1.21-6.02-1.05-.1,0-.2.06-.27.13-.07.08-6.91,7.8-9.48,10.18-.12.11-.16.27-.11.43.05.15.19.25.35.27.32.03.64.07.96.09l-4.71,5.91c-.1.13-.12.3-.04.45.08.14.24.22.4.2.25-.03.54-.06.8-.09l-1.96,2.29c-.1.12-.12.28-.06.42.05.11.15.18.26.21l-2.04,2.96c-.09.12-.09.29-.02.42s.21.21.36.21c.32,0,.65-.02.98-.03L.06,35.57c-.08.13-.07.29,0,.42.08.13.23.2.38.18,11.72-1.14,23.57-1.39,36.22-.75,1.09.55,2.17.83,3.25.83s2.14-.27,3.2-.82l35.57.45c.15,0,.27-.07.35-.2.07-.12.08-.27.01-.4l-1.23-2.29c.42.01.84.03,1.27.04.15,0,.29-.08.36-.21.07-.13.06-.29-.02-.42h0ZM75.54,25.72c-6.48-.68-17.43-1.05-27.34,2.25,6.61-4.25,14.27-6.87,22.91-7.82l4.43,5.56h0ZM49.25,15.83c5.13-4.08,10.36-6.34,14.04-6.09.84.95,6.05,6.8,8.79,9.5-.26.02-.52.06-.78.09-.05,0-.09,0-.14.02-10.04,1.08-18.8,4.38-26.14,9.84-.02.01-.03.02-.04.04-1.64,1.23-3.22,2.56-4.73,4.01l.08-5.52v-.89c.65-2.85,4.22-7.26,8.91-10.99h0ZM29.13,1.48c2.97,2.73,9.55,13.75,10.41,25.31l-.08,5.9c-5.4-9.79-10.12-18.23-17.23-20.94,1.25-3.17,5.66-8.77,6.9-10.27h0ZM16.4,9.74c1.57-.11,3.39.23,5.42.98-.19.4-.36.79-.48,1.13-.07.21.04.43.25.51,6.81,2.36,11.44,10.36,16.65,19.77-1.14-1.03-2.32-2.01-3.54-2.92-.01-.01-.03-.02-.04-.03-7.34-5.47-16.1-8.77-26.15-9.85-.04-.01-.09-.02-.13-.02-.26-.03-.52-.06-.78-.09,2.73-2.7,7.95-8.55,8.79-9.5h0ZM8.57,20.16c8.64.95,16.3,3.57,22.91,7.82-9.91-3.3-20.86-2.93-27.34-2.25l4.43-5.56h0ZM1.15,35.3l1.38-2.32c2.72-.1,5.44-.3,8.08-.51,8.78-.68,17.1-1.32,24.34,2.08-11.75-.52-22.85-.29-33.81.75h0ZM78.01,35.07l-33.5-.42c7.29-3.51,15.69-2.86,24.56-2.18,2.56.2,5.18.4,7.82.5l1.13,2.09h0ZM69.13,31.68c-9.56-.74-18.59-1.44-26.41,3.01-.05.03-.09.06-.12.11-1.87.92-3.71.89-5.64-.11-7.82-4.44-16.84-3.74-26.4-3-3,.23-6.1.47-9.18.54l1.88-2.73c2.57.04,5.22-.1,8.01-.25,9.34-.52,18.99-1.06,26.65,5.48.07.06.17.1.26.1.11,0,.23-.05.3-.14.14-.17.12-.42-.04-.57-7.91-6.75-17.73-6.2-27.22-5.67-2.77.16-5.41.3-7.95.26l1.96-2.29c7.19-.67,18.95-.83,28.94,3.41,1.89,1.41,3.69,2.96,5.38,4.65.02.02.04.03.06.04.02.01.03.02.05.03,0,0,.01,0,.02.01,0,0,0,0,0,0,.05.02.1.03.15.03h0c.05,0,.1,0,.15-.03,0,0,.02-.01.02-.02s.01,0,.02,0c.02,0,.03-.02.04-.04s.04-.02.05-.03c1.7-1.7,3.49-3.25,5.38-4.65,9.99-4.24,21.75-4.08,28.94-3.41l1.96,2.29c-2.54.04-5.18-.11-7.95-.26-9.49-.53-19.31-1.07-27.22,5.67-.17.14-.19.4-.04.57.08.09.19.14.3.14.09,0,.18-.03.26-.1,7.66-6.54,17.32-6,26.65-5.48,2.79.16,5.44.29,8.01.25l1.88,2.73c-3.07-.07-6.17-.31-9.18-.54h0Z" /></svg>;
}
let boxHeadlines = new Set(["The idea", "Who is it for?", "What makes it different?", "Why it matters", "New Ways to Look at This"]);
let boxHeadlinePrefix = "24:1 means this:";
function isBoxHeadline(line) {
  return boxHeadlines.has(line.trim().replace(/:$/, ""));
}
function renderBoxLine(line, inlinePrefix) {
  if (isBoxHeadline(line)) {
    return <span className="weight-bold">{line}</span>;
  }
  if (inlinePrefix && line.startsWith(boxHeadlinePrefix)) {
    return <Fragment><span className="weight-bold">{boxHeadlinePrefix}</span>{line.slice(boxHeadlinePrefix.length)}</Fragment>;
  }
  return line;
}
function ScrollBox(e) {
  let {
    value: n,
    onChange: s,
    placeholder: i,
    readOnly: l,
    tall: r,
    size: o,
    loading: c,
    inputRef: d,
    onKeyDown: h,
    accessory,
    headlines
  } = e;
  let mirror = useRef(null);
  let lines = headlines ? String(n ?? "").split("\n") : [];
  let inlinePrefix = Boolean(l && !d);
  let styled = lines.some(line => isBoxHeadline(line) || (inlinePrefix && line.startsWith(boxHeadlinePrefix)));
  let staticText = styled && inlinePrefix;
  let styledLines = styled ? lines.map((line, index) => <Fragment key={index}>{index ? "\n" : null}{renderBoxLine(line, inlinePrefix)}</Fragment>) : null;
  let u = useRef(null);
  let p = d || u;
  let [x, m] = useState(false);
  let [g, j] = useState(0);
  function y(e) {
    let n = e.clientHeight;
    let s = e.scrollHeight - n;
    let t = Math.max(0, n - 32 - 20);
    let a = s > 0 ? 10 + Math.round(e.scrollTop / s * t) : 10;
    return {
      overflow: s,
      height: 32,
      travel: t,
      top: a
    };
  }
  function w() {
    let e = p.current;
    if (!e) {
      return;
    }
    if (mirror.current) {
      mirror.current.scrollTop = e.scrollTop;
    }
    let {
      overflow: n,
      height: s,
      top: t
    } = y(e);
    let a = n > 2;
    m(a);
    j(a ? t : 0);
  }
  useLayoutEffect(() => {
    w();
  });
  let f = [function (e) {
    let {
      tall: n,
      size: s
    } = e;
    if (n) {
      return "scrollbox tall";
    } else if (s === "compact") {
      return "scrollbox compact";
    } else if (s === "idea-expanded") {
      return "scrollbox idea-expanded";
    } else {
      return "scrollbox";
    }
  }({
    tall: r,
    size: o
  }), c ? "loading" : "", accessory ? "has-accessory" : "", styled && !staticText ? "has-headlines" : ""].filter(Boolean).join(" ");
  return <div className={f} onClick={accessory ? event => {
    if (event.target === event.currentTarget) {
      p.current?.focus({ preventScroll: true });
    }
  } : undefined}>{staticText ? <div ref={p} className="scroll-input scroll-static" tabIndex={0} onScroll={w}>{styledLines}</div> : <Fragment>{styled ? <div ref={mirror} className="scroll-input scroll-mirror" aria-hidden="true">{styledLines}{"\n"}</div> : null}<textarea ref={p} className="scroll-input" value={n} readOnly={l} placeholder={i} onChange={s} onKeyDown={h} onScroll={w} /></Fragment>}{x ? <Fragment><div className="scroll-thumb" style={{
        top: g
      }} onPointerDown={function (e) {
        let n = p.current;
        if (!n || !x) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        let s = e.clientY;
        let t = n.scrollTop;
        let {
          overflow: a,
          travel: i
        } = y(n);
        function l(e) {
          n.scrollTop = t + (e.clientY - s) / Math.max(1, i) * a;
          w();
        }
        window.addEventListener("pointermove", l);
        window.addEventListener("pointerup", function e() {
          window.removeEventListener("pointermove", l);
          window.removeEventListener("pointerup", e);
        });
      }} role="scrollbar" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={g} /><svg className="scroll-arrows" style={{
        top: g + 16
      }} viewBox="0 0 16 30" aria-hidden="true"><path d="M3 12 L8 4 L13 12" /><path d="M3 18 L8 26 L13 18" /></svg></Fragment> : null}{accessory}</div>;
}
export default function PPPClient() {
  let [e, n] = useState("password");
  let [s, o] = useState(null);
  let [p, x] = useState("");
  let [m, g] = useState("");
  let [j, y] = useState("");
  let [w, f] = useState("");
  let [b, v] = useState("");
  let [k, N] = useState("");
  let [S, C] = useState("");
  let [E, T] = useState("");
  let [P, M] = useState(false);
  let [W, L] = useState(false);
  let [O, I] = useState(false);
  let [R, F] = useState("");
  let [A, G] = useState(false);
  let [B, D] = useState(false);
  let Z = useRef(null);
  let _ = useRef(null);
  let mediaRecorderRef = useRef(null);
  let mediaStreamRef = useRef(null);
  let audioChunksRef = useRef([]);
  let recordTimerRef = useRef(null);
  let shouldTranscribeRef = useRef(false);
  let voiceBusyRef = useRef(false);
  let voiceStartingRef = useRef(false);
  let voiceMountedRef = useRef(true);
  let [voiceBusy, setVoiceBusy] = useState(false);
  let [q, z] = useState(false);
  let K = useRef(null);
  let H = useRef(null);
  let [showAccess, setShowAccess] = useState(false);
  let accessRef = useRef(null);
  function Y(e) {
    n(e);
    try {
      sessionStorage.setItem(l, e);
    } catch (e) {}
  }
  function goHome(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    X();
    z(false);
    o(null);
    setShowAccess(false);
    x("");
    g("");
    Y("password");
    window.scrollTo(0, 0);
  }
  function stopMediaTracks() {
    let stream = mediaStreamRef.current;
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    mediaStreamRef.current = null;
  }
  function clearRecordTimer() {
    if (recordTimerRef.current) {
      clearTimeout(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  }
  function setBusy(next) {
    voiceBusyRef.current = next;
    setVoiceBusy(next);
  }
  function applyTranscript(text) {
    let spoken = String(text || "").trim();
    if (!spoken) {
      return;
    }
    M(false);
    let current = String(Z.current?.value || "").trim();
    let next = current ? `${current} ${spoken}` : spoken;
    y(next);
    f(next);
    requestAnimationFrame(() => {
      Z.current?.focus({
        preventScroll: true
      });
    });
  }
  function pickRecorderMime() {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return "";
    }
    return ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/aac"].find(type => MediaRecorder.isTypeSupported(type)) || "";
  }
  function extensionForMime(type) {
    let value = String(type || "").toLowerCase();
    if (value.includes("mp4") || value.includes("m4a") || value.includes("aac")) {
      return "mp4";
    }
    if (value.includes("ogg")) {
      return "ogg";
    }
    if (value.includes("wav")) {
      return "wav";
    }
    return "webm";
  }
  async function transcribeRecording(blob) {
    if (!blob || blob.size < 256) {
      F("No speech detected. Try again.");
      return;
    }
    setBusy(true);
    F("Turning speech into text…");
    try {
      let form = new FormData();
      let type = blob.type || "audio/webm";
      form.append("audio", blob, `idea.${extensionForMime(type)}`);
      let response = await fetch("/api/transcribe", {
        method: "POST",
        body: form
      });
      let data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw Error(data?.error || "Voice typing failed. Try again.");
      }
      if (!voiceMountedRef.current) {
        return;
      }
      F("");
      applyTranscript(data?.text);
    } catch (error) {
      if (voiceMountedRef.current) {
        F(error.message || "Voice typing failed. Try again.");
      }
    } finally {
      if (voiceMountedRef.current) {
        setBusy(false);
      }
    }
  }
  function finishRecording() {
    let recorder = mediaRecorderRef.current;
    let chunks = audioChunksRef.current.slice();
    let type = recorder?.mimeType || chunks[0]?.type || "audio/webm";
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
    stopMediaTracks();
    G(false);
    if (!shouldTranscribeRef.current) {
      return;
    }
    shouldTranscribeRef.current = false;
    transcribeRecording(new Blob(chunks, {
      type
    }));
  }
  function X() {
    shouldTranscribeRef.current = false;
    clearRecordTimer();
    let recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch (e) {}
    } else {
      mediaRecorderRef.current = null;
      audioChunksRef.current = [];
      stopMediaTracks();
    }
    var e;
    if ((e = _.current) != null) {
      try {
        e.stop();
      } catch (e) {}
    }
    _.current = null;
    G(false);
  }
  async function startVoice() {
    if (voiceBusyRef.current || voiceStartingRef.current || mediaRecorderRef.current) {
      return;
    }
    voiceStartingRef.current = true;
    F("");
    M(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      voiceStartingRef.current = false;
      F("Voice typing isn’t supported in this browser. Try Chrome or Safari.");
      return;
    }
    try {
      let stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      if (!voiceMountedRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      shouldTranscribeRef.current = true;
      let mimeType = pickRecorderMime();
      let recorder = mimeType ? new MediaRecorder(stream, {
        mimeType
      }) : new MediaRecorder(stream);
      recorder.ondataavailable = event => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      recorder.onerror = () => {
        shouldTranscribeRef.current = false;
        F("Voice typing failed. Try again.");
        X();
      };
      recorder.onstop = () => finishRecording();
      mediaRecorderRef.current = recorder;
      recorder.start();
      G(true);
      recordTimerRef.current = setTimeout(() => {
        if (mediaRecorderRef.current) {
          stopVoice();
        }
      }, 60000);
    } catch (error) {
      stopMediaTracks();
      G(false);
      F(error?.name === "NotAllowedError" || error?.name === "SecurityError" ? "Microphone access was blocked. Allow the mic in your browser settings." : "Couldn’t start the microphone. Try again.");
    } finally {
      voiceStartingRef.current = false;
    }
  }
  function stopVoice() {
    shouldTranscribeRef.current = true;
    clearRecordTimer();
    let recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch (e) {
        finishRecording();
      }
      return;
    }
    finishRecording();
  }
  async function J() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      stopVoice();
      return;
    }
    if (voiceBusyRef.current || voiceStartingRef.current) {
      return;
    }
    X();
    L(true);
    F("");
    try {
      let e = await fetch("/api/idea", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          mode: "idea",
          idea: j || w,
          change: b,
          sessionId: getSessionId()
        })
      });
      let n = await e.json();
      if (!e.ok) {
        throw Error((n == null ? undefined : n.error) || "Something went wrong");
      }
      let s = function (e) {
        var n;
        var s;
        var t;
        let a = (e == null ? undefined : e.yourIdea) || (e == null || (n = e.idea) == null ? undefined : n.idea) || (e == null ? undefined : e.idea) || "";
        let i = (e == null || (s = e.idea) == null ? undefined : s.whoFor) || "";
        let l = (e == null || (t = e.idea) == null ? undefined : t.different) || "";
        let r = [];
        if (a) {
          r.push(`The idea
${a}`);
        }
        if (i) {
          r.push(`
Who is it for?
${i}`);
        }
        if (l) {
          r.push(`
What makes it different?
${l}`);
        }
        return r.join("\n");
      }(n);
      let t = (n == null ? undefined : n.yourPurpose) || (n == null ? undefined : n.purpose) || "";
      let a = function (e) {
        let n = "24:1 means this: what is one thing you can do today that 24 hours from now your future self will thank you for?";
        let s = String((e == null ? undefined : e.progress) || "").split("\n").map(e => e.trim()).filter(Boolean).join("\n\n");
        if (s) {
          return `${n}

${s}`;
        } else {
          return n;
        }
      }(n);
      f(s || j || "");
      N(String(t).replace(/^(Why it matters:)[ \t]+(?=\S)/m, "$1\n"));
      C(a);
      M(true);
      D(true);
    } catch (e) {
      F(e.message || "Something went wrong");
    } finally {
      L(false);
    }
  }
  async function U() {
    I(true);
    F("");
    try {
      let e = await fetch("/api/idea", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          mode: "perspective",
          idea: w || j,
          purpose: k,
          stuck: E,
          sessionId: getSessionId()
        })
      });
      let n = await e.json();
      if (!e.ok) {
        throw Error((n == null ? undefined : n.error) || "Something went wrong");
      }
      T(String((n == null ? undefined : n.perspective) || (n == null ? undefined : n.output) || "").replace(/\.\s+/g, ".\n\n").replace(/\n{3,}/g, "\n\n").trim());
    } catch (e) {
      F(e.message || "Something went wrong");
    } finally {
      I(false);
    }
  }
  async function V(e) {
    e.preventDefault();
    g("");
    try {
      let e = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          password: p.trim(),
          sessionId: getSessionId()
        })
      });
      let n = await e.json();
      if (e.ok && n.ok) {
        // Dismiss the mobile keyboard before the password field is removed.
        H.current?.blur();
        Y("tool");
        return;
      }
      if (e.status === 503) {
        g("Sign-in is temporarily unavailable. Please try again shortly.");
        return;
      }
    } catch (e) {
      g("Something went wrong. Please try again.");
      return;
    }
    g("That's not quite right. Please check your notebook password and try again.");
  }
  useEffect(() => {
    let e = function () {
      try {
        let e = sessionStorage.getItem(l);
        if (e === "password" || e === "tool") {
          return e;
        }
      } catch (e) {}
      return null;
    }();
    if (e) {
      n(e);
    }
  }, []);
  useEffect(() => {
    z(false);
  }, [e, s]);
  useEffect(() => {
    if (q) {
      document.addEventListener("keydown", e);
      return () => document.removeEventListener("keydown", e);
    }
    function e(e) {
      if (e.key === "Escape") {
        z(false);
      }
    }
  }, [q]);
  useEffect(() => {
    voiceMountedRef.current = true;
    return () => {
      voiceMountedRef.current = false;
      X();
    };
  }, []);
  let Q = (W || O) && e === "tool";
  let canClear = Boolean(w || j || B || R || A || W || voiceBusy);
  

  useEffect(() => {
    let path = "/";
    if (s === "what") path = "/what";
    else if (s === "who") path = "/who";
    else if (s === "legal") path = "/legal";
    else if (e === "tool") path = "/tool";
    trackPageView(path);
  }, [s, e]);
  useEffect(() => startActivityTracker(), []);

  useEffect(() => {
    if (e !== "password" || s) {
      return undefined;
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [e, s]);

  useLayoutEffect(() => {
    if (e !== "tool") {
      return undefined;
    }
    // iOS Safari can keep the scroll offset from the password field and
    // reapply it while the keyboard closes, so hold the top briefly.
    let scrollTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    let viewport = window.visualViewport;
    let userEvents = ["touchstart", "pointerdown", "wheel", "keydown"];
    scrollTop();
    let frame = window.requestAnimationFrame(scrollTop);
    let timers = [100, 300, 600].map(ms => window.setTimeout(scrollTop, ms));
    timers.push(window.setTimeout(release, 1000));
    viewport?.addEventListener("resize", scrollTop);
    userEvents.forEach(type => window.addEventListener(type, release, { passive: true }));
    function release() {
      window.cancelAnimationFrame(frame);
      timers.forEach(id => window.clearTimeout(id));
      viewport?.removeEventListener("resize", scrollTop);
      userEvents.forEach(type => window.removeEventListener(type, release));
    }
    return release;
  }, [e]);

  useEffect(() => {
    if (!showAccess || e !== "password" || s) {
      return undefined;
    }
    let desktop = window.matchMedia("(min-width: 721px)").matches;
    let reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = window.setTimeout(() => {
      accessRef.current?.scrollIntoView({
        block: "nearest",
        behavior: reduceMotion ? "auto" : "smooth"
      });
    }, reduceMotion ? 0 : 420);
    let id = desktop ? window.requestAnimationFrame(() => {
      var n;
      if ((n = H.current) != null) {
        n.focus({
          preventScroll: true
        });
      }
    }) : 0;
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(id);
    };
  }, [e, s, showAccess]);

  return <div className={`shell${Q ? " idea-loading-page" : ""}`}><header className="bar site-header"><a className="site-wordmark" href="/" aria-label="hello idea. home" onClick={goHome}>hello idea.</a><div className={`nav-burger${q ? " is-open" : ""}`} ref={K}><button type="button" className="burger-btn" aria-label={q ? "Close menu" : "Menu"} aria-expanded={q} aria-haspopup="true" onClick={() => z(e => !e)}><span className="burger-icon burger-icon--two" aria-hidden="true"><span /><span /></span></button>{q ? <div className="nav-overlay" role="presentation" onClick={() => z(false)}><nav className="nav-menu" aria-label="Site" onClick={e => e.stopPropagation()}><ul>{[{
                key: "what",
                label: "What?"
              }, {
                key: "who",
                label: "Who?"
              }, {
                key: "legal",
                label: "House rules"
              }].map(e => <li key={e.key}><button type="button" className="nav-menu-item" onClick={() => {
                  var n;
                  n = e.key;
                  z(false);
                  o(n);
                  return;
                }}>{e.label}</button></li>)}<li><CloseButton className="nav-menu-close" label="Close menu" onClick={() => z(false)} /></li></ul></nav></div> : null}</div></header>{s === "what" ? <Layout as="article" variant="sheet" className="sheet sheet-what"><div className="sheet-top"><CloseButton onClick={() => o(null)} /></div><h2 className="landing-headline"><span className="landing-headline-line">Everyone has ideas. Not everyone</span>{" "}<span className="landing-headline-line">knows what to do with them.</span></h2><p>Our notebook and AI Idea Helper are designed to help you turn ideas into something real.</p><p>Old-school scribbling with a little digital help.</p><p>Use your notebook to think, sketch, question and explore. When you have an idea worth pursuing, bring it here.</p><p><span className="weight-bold">Three Ps. One simple formula.</span></p><p>Type in your idea and, in seconds, get:</p><div className="ppp-points"><p><span className="weight-bold">Purpose</span>: Your idea clearly worded, why it matters and who it’s for.</p><p><span className="weight-bold">Progress</span>: Four simple, practical steps you can take straight away.</p><p><span className="weight-bold">Perspective</span>: Stuck? Get fresh ways of thinking to help you solve problems.</p></div><p>Take this thinking back to your notebook and get to work.</p><p>Repeat. Every small step forward is a win.</p><p><span className="weight-bold">Born from 2,503 failed attempts.</span></p><p>We developed this formula while building Good Citizens Eyewear with my two young kids.</p><p>Our thinking has been shared on two <span className="tedx-bold">TED</span>x stages, with over 100 organisations including Google and Tesla, and now forms part of school and higher education curricula.</p><p>Now it’s yours to use.</p><button type="button" className="landing-cta sheet-cta" onClick={function () {
        o(null);
        if (e !== "tool") {
          Y("password");
          setShowAccess(true);
          requestAnimationFrame(() => {
            var e;
            if ((e = H.current) == null) {
              return undefined;
            } else {
              return e.focus({
                preventScroll: true
              });
            }
          });
        }
      }}>Let’s get started<svg className="landing-cta-arrow" width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path d="M1 5h15.5M12.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></button><NotebookIcon /><a className="text-link" href={i} target="_blank" rel="noopener noreferrer">Buy the notebook here</a></Layout> : null}{s === "who" ? <Layout as="article" variant="sheet" className="sheet sheet-who"><div className="sheet-top"><CloseButton onClick={() => o(null)} /></div><img className="who-portrait" src="/nik-robinson-orange.jpg" width={260} height={173} alt="Nik Robinson" /><p className="lead">I’m Nik Robinson, a dad and founder of Good Citizens Eyewear. I failed most subjects at school, live and work in Sydney, Australia, and am madly passionate about helping people with ideas.</p><p>With no prior experience, my two young kids and <span className="weight-bold">I failed 2,503 times</span> trying to turn a discarded plastic bottle into eyewear.</p><p>I know first-hand what happens when an idea gets out of control in the best possible way.</p><p>I also know how much it takes to keep going when everything seems to be failing.</p><p>Our little idea has put us in situations that have been <strong>equally terrifying and exciting</strong>.</p><p>A <span className="weight-bold">window at Selfridges in London</span> next to Prada, letters from a rather lovely man called <span className="weight-bold">Sir David Attenborough</span>, a rock star wearing our shades on stage (<span className="weight-bold">thanks, Robbie Williams</span>), meetings with world leaders, <span className="weight-bold">Forbes</span> in the US and the odd bit of front-page news.</p><p>I’ve stood on the <span className="tedx-bold">TED</span>x stage twice (forgot my lines both times) and somehow ended up sharing our thinking with teams at Tesla, Google and over 100 other companies.</p><p>Ironically, that thinking is now part of school and higher education curricula.</p><p><span className="weight-bold">But the best bit</span>? An army of Good Citizens around the world proudly wearing our glasses.</p><p>I’m fascinated by what ordinary people can achieve when they refuse to give up on an idea.</p><p>That’s why we built this site and its accompanying notebook. <span className="weight-bold">To help you with yours.</span></p><p><a className="text-link" href="https://www.nikrobinsonspeaking.com/" target="_blank" rel="noopener noreferrer">Book Nik & Harry to speak</a></p></Layout> : null}{s === "legal" ? <Layout as="article" variant="sheet" className="sheet sheet-legal"><div className="sheet-top"><CloseButton onClick={() => o(null)} /><p className="lead"><span className="weight-bold">What idea?</span></p></div><p>Your ideas are yours.</p><p>We don’t see them or save them. Refresh or close this page and your words disappear.</p><p>We’re not here to judge whether your idea is a goodie or a baddie. We’re simply here to help you think.</p><p>What you do with your idea is up to you, and so is the responsibility for what happens next.</p><p>This is your journey.</p></Layout> : null}{s ? null : e === "password" ? <Layout as="main" variant="landing" className="stage landing-screen"><div className="landing-block"><div className="landing-hero"><h1 className="landing-headline"><span className="landing-headline-line">Everyone has ideas.</span><span className="landing-headline-line landing-headline-line-mid">Not everyone knows</span><span className="landing-headline-line">what to do with them.</span></h1><p className="landing-intro landing-copy">Get clarity and four simple steps to get your idea going. <span className="weight-bold">Instantly.</span></p><div className="landing-actions"><button type="button" className="landing-cta" aria-expanded={showAccess} aria-controls="landing-access" onClick={() => setShowAccess(true)}>Start here<svg className="landing-cta-arrow" width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path d="M1 5h15.5M12.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></button><button type="button" className="text-link landing-learn" onClick={() => o("what")}>Learn more</button></div></div><div id="landing-access" ref={accessRef} className={`landing-access${showAccess ? " is-open" : ""}`} inert={!showAccess}><div className="landing-access-inner"><form className="landing-form" onSubmit={V}><p className="landing-start">Got the notebook?</p><div className="landing-pass-row landing-pass-row--line"><input ref={H} type="password" className="landing-pass-input landing-pass-input--line" value={p} placeholder="Enter password" autoComplete="current-password" onChange={e => x(e.target.value)} /><button type="submit" className="landing-submit-arrow" aria-label="Continue"><svg className="landing-submit-arrow-icon" width="26" height="15.5" viewBox="0.375 0 16.75 10" aria-hidden="true"><path d="M1 5h15.5M12.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div><p className="hint landing-hint">Hint: Page 48. First word of the quote, beginning with K.</p>{m ? <p className="password-error">{m}</p> : null}<p className="landing-notebook landing-copy"><a className="text-link" href={i} target="_blank" rel="noopener noreferrer">Don’t have the notebook?</a></p></form></div></div></div></Layout> : <Layout as="main" variant="tool" className="stage tool"><section className="block"><div className="section-heading"><h2>Your idea</h2><CopyButton text={w || j} /></div><div className="field"><ScrollBox headlines={true} inputRef={Z} accessory={<button type="button" className={A ? "idea-mic listening" : "idea-mic"} onClick={function () {
              if (A) {
                stopVoice();
                return;
              }
              startVoice();
            }} disabled={W || voiceBusy} aria-label={A ? "Stop voice typing" : voiceBusy ? "Turning speech into text" : "Record idea by voice"} aria-pressed={A}><MicIcon /></button>} size={B ? "idea-expanded" : "compact"} loading={W || voiceBusy} value={w || j} readOnly={P} placeholder="Type or click the microphone to describe your idea. Keep it simple." onChange={e => {
            let n = e.target.value;
            y(n);
            f(n);
          }} onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              J();
            }
          }} /><div className="actions left idea-actions"><button type="button" className="landing-cta idea-go" disabled={W || A || voiceBusy} onClick={J}>Go<svg className="landing-cta-arrow" width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path d="M1 5h15.5M12.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></button>{canClear ? <button type="button" className="text-link idea-link" onClick={function () {
              X();
              y("");
              f("");
              v("");
              N("");
              C("");
              T("");
              M(false);
              L(false);
              I(false);
              D(false);
              F("");
              o(null);
              Y("tool");
              requestAnimationFrame(() => {
                var e;
                if ((e = Z.current) != null) {
                  e.focus({
                    preventScroll: true
                  });
                }
              });
            }}>Clear</button> : null}{P ? <button type="button" className="text-link idea-link" onClick={() => {
              M(false);
              requestAnimationFrame(() => {
                var e;
                if ((e = Z.current) == null) {
                  return undefined;
                } else {
                  return e.focus({
                    preventScroll: true
                  });
                }
              });
            }}>Edit</button> : null}{W ? <div className="idea-loading" role="status" aria-live="polite"><LoadingCircle /><span className="loading-label">Thinking</span></div> : null}</div></div></section>{R ? <p className="status">{R}</p> : null}{B ? <Fragment><div className="split"><section className="pair"><div className="section-heading"><h2 className="ppp-heading">Purpose<span>(Why you’re doing it)</span></h2><CopyButton text={k} /></div><ScrollBox headlines={true} tall={true} readOnly={true} value={k} /></section><section className="pair"><h2 className="ppp-heading">Progress<span>(Every small step counts)</span></h2><ScrollBox headlines={true} tall={true} readOnly={true} value={S} /></section></div><p className="banner">Nothing is saved. Before closing or refreshing, copy your words or write them in your notebook.</p><section className="block"><h2 className="ppp-heading">Perspective<span>(See your problem with fresh eyes)</span></h2><div className="field"><ScrollBox headlines={true} value={E} placeholder="Stuck? Copy and paste the words from your Idea and Purpose boxes here, then describe your problem. We’ll help you see it with fresh eyes." onChange={e => T(e.target.value)} /><div className="actions"><button type="button" className="landing-cta idea-go" disabled={O} onClick={U}>{O ? "…" : "Go"}<svg className="landing-cta-arrow" width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path d="M1 5h15.5M12.5 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" /></svg></button></div></div></section></Fragment> : null}</Layout>}<footer className="bar site-footer site-footer--stacked"><p className="footer-tagline">For ideas that didn’t exist yesterday.</p><p className="footer-credit">Good Citizens © 2026</p></footer></div>;
}