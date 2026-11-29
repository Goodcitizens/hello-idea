'use client';

import { useState } from 'react';

async function postJson(body) {
  const response = await fetch('/api/idea', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (text.trim().charAt(0) === '<') {
    throw new Error('The helper didn’t answer. Try Go again.');
  }
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error('The helper didn’t answer. Try Go again.');
  }
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Try again.');
  return data;
}

function cleanPerspective(text) {
  let value = String(text || '').replace(/\r\n/g, '\n').trim();
  const divider = value.indexOf('\n---');
  if (divider !== -1) value = value.slice(0, divider);
  value = value.replace(/^Thanks for sharing where you're stuck\.\s*/i, '');
  value = value.replace(/^New Ways to Look at This\s*/i, '');
  return value.trim();
}

function ideaText(data, fallback) {
  if (data?.idea && typeof data.idea === 'object' && data.idea.idea) return data.idea.idea;
  if (typeof data?.idea === 'string') return data.idea;
  return fallback;
}

export default function PPPClient() {
  const [idea, setIdea] = useState('');
  const [ideaLocked, setIdeaLocked] = useState(false);
  const [purpose, setPurpose] = useState('');
  const [progress, setProgress] = useState('');
  const [note, setNote] = useState('');
  const [perspective, setPerspective] = useState('');
  const [ideaStatus, setIdeaStatus] = useState('');
  const [perspectiveStatus, setPerspectiveStatus] = useState('');
  const [showPerspective, setShowPerspective] = useState(false);
  const [sheet, setSheet] = useState(null);
  const [loadingIdea, setLoadingIdea] = useState(false);
  const [loadingPerspective, setLoadingPerspective] = useState(false);

  async function onIdeaGo() {
    const text = idea.trim();
    if (!text || loadingIdea) return;
    setIdeaStatus('');
    setLoadingIdea(true);
    setPurpose('…');
    setProgress('…');
    try {
      const data = await postJson({ mode: 'idea', idea: text, change: '' });
      const clarified = ideaText(data, text);
      setIdea(clarified);
      setIdeaLocked(true);
      setPurpose(data.purpose || '');
      setProgress(data.progress || '');
    } catch (error) {
      setPurpose('');
      setProgress('');
      setIdeaStatus(error.message);
    } finally {
      setLoadingIdea(false);
    }
  }

  async function onPerspectiveGo() {
    const text = note.trim();
    if (!text || loadingPerspective) return;
    setPerspectiveStatus('');
    setShowPerspective(true);
    setPerspective('…');
    setLoadingPerspective(true);
    try {
      const data = await postJson({
        mode: 'perspective',
        idea,
        purpose,
        stuck: text,
      });
      setPerspective(cleanPerspective(data.output || ''));
    } catch (error) {
      setPerspective('');
      setShowPerspective(false);
      setPerspectiveStatus(error.message);
    } finally {
      setLoadingPerspective(false);
    }
  }

  async function copyText(value) {
    const v = String(value || '').trim();
    if (!v) return;
    try {
      await navigator.clipboard.writeText(v);
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <header className="bar">
        <button type="button" className="text-btn" onClick={() => setSheet('what')}>What?</button>
        <button type="button" className="text-btn" onClick={() => setSheet('who')}>Who?</button>
      </header>

      {sheet ? null : (
        <main id="tool">
          <section className="block">
            <h2>Your idea</h2>
            <div className="field">
              <div className="box">
                <textarea
                  rows={4}
                  value={idea}
                  readOnly={ideaLocked}
                  placeholder="Type your idea. Messy is fine. Hit ‘Go’. You can make changes anytime by clicking ‘Edit’."
                  onChange={(e) => setIdea(e.target.value)}
                />
              </div>
              <div className="actions">
                {idea.trim() ? (
                  <button type="button" className="btn ghost" onClick={() => copyText(idea)}>Copy</button>
                ) : null}
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => {
                    setIdeaLocked(false);
                  }}
                >
                  Edit
                </button>
                <button type="button" className="btn solid" disabled={loadingIdea} onClick={onIdeaGo}>
                  {loadingIdea ? '…' : 'Go'}
                </button>
              </div>
            </div>
            {ideaStatus ? <p className="status">{ideaStatus}</p> : null}
          </section>

          <div className="split">
            <section className="block">
              <h2>Purpose <span>(Why you’re doing it)</span></h2>
              <div className="field">
                <div className="box box-tall">
                  <div className="output">{purpose}</div>
                </div>
                {purpose && purpose !== '…' ? (
                  <div className="actions">
                    <button type="button" className="btn ghost" onClick={() => copyText(purpose)}>Copy</button>
                  </div>
                ) : null}
              </div>
            </section>
            <section className="block">
              <h2>Progress <span>(Every small step counts)</span></h2>
              <div className="field">
                <div className="box box-tall">
                  <div className="output">{progress}</div>
                </div>
                {progress && progress !== '…' ? (
                  <div className="actions">
                    <button type="button" className="btn ghost" onClick={() => copyText(progress)}>Copy</button>
                  </div>
                ) : null}
              </div>
            </section>
          </div>

          <p className="notice">
            <i aria-hidden="true" />
            <span>
              <strong>Nothing is saved.</strong> Close or refresh this page and your words are gone. Copy them into an email or file, or write them in your notebook. <strong>Stuck?</strong> Use the Perspective box below. Write it down or copy it now.
            </span>
            <i aria-hidden="true" />
          </p>

          <section className="block">
            <h2>Perspective <span>(See your problem with fresh eyes)</span></h2>
            <div className="field">
              <div className="box">
                <textarea
                  rows={5}
                  value={note}
                  placeholder="Stuck? Copy and paste the words from your Idea and Purpose boxes here, then describe your problem. We’ll help you see it with fresh eyes."
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div className="actions">
                <button type="button" className="btn solid" disabled={loadingPerspective} onClick={onPerspectiveGo}>
                  {loadingPerspective ? '…' : 'Go'}
                </button>
              </div>
            </div>
            {perspectiveStatus ? <p className="status">{perspectiveStatus}</p> : null}
            {showPerspective && perspective ? (
              <div className="result">
                <div className="output">{perspective}</div>
                <div className="actions">
                  <button type="button" className="btn ghost" onClick={() => copyText(perspective)}>Copy</button>
                </div>
              </div>
            ) : null}
          </section>
        </main>
      )}

      {sheet === 'what' ? (
        <article className="sheet">
          <div className="sheet-top">
            <h2>What is the PPP formula?</h2>
            <button type="button" className="close" onClick={() => setSheet(null)}>Close <span>X</span></button>
          </div>
          <p>A simple way to turn ideas into reality, learn from failure and keep moving forward.</p>
          <p className="tight">Purpose: Why does your idea matter?<br />Progress: What’s your next small step?<br />Perspective: Stuck? What are you not seeing?</p>
          <p>Repeat. Every small step forward is a win.</p>
        </article>
      ) : null}

      {sheet === 'who' ? (
        <article className="sheet">
          <div className="sheet-top">
            <p className="lead">Hi, I’m Nik, founder of Good Citizens.</p>
            <button type="button" className="close" onClick={() => setSheet(null)}>Close <span>X</span></button>
          </div>
          <p>We built this tool to help you put our formula into practice and get your own ideas off the ground.</p>
        </article>
      ) : null}

      {sheet === 'legal' ? (
        <article className="sheet">
          <div className="sheet-top">
            <p className="lead">The boring but important legal bit.</p>
            <button type="button" className="close" onClick={() => setSheet(null)}>Close <span>X</span></button>
          </div>
          <p>Your ideas are yours. We don’t save them. Refresh or close this window and your words disappear.</p>
        </article>
      ) : null}

      <footer className="bar">
        <span>© 2026. Good Citizens</span>
        <button type="button" className="text-btn" onClick={() => setSheet('legal')}>Boring but important legal</button>
      </footer>
    </>
  );
}