'use client';
export default function Err({ reset }: { reset: () => void }) { return <main className="login"><div className="card"><h1>That did not work</h1><p style={{ margin: '10px 0 18px' }}>Nothing was lost. Try again, or go back to Home.</p><div className="row"><button className="btn" onClick={reset}>Try again</button><a className="btn line" href="/">Home</a></div></div></main>; }
