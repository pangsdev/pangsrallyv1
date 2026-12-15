import { useEffect, useId, useState } from 'react';
import { ApiError, testSeason, type PlayerInvite } from '../testSeason/api';
import { SCOUT_BADGES } from '../race/testSeason';
import './invite.css';

const METAL: Record<number, { hi: string; mid: string; lo: string }> = {
  1: { hi: '#ffd9b0', mid: '#c67b3c', lo: '#5e3210' },
  3: { hi: '#ffffff', mid: '#b9c4d6', lo: '#4d586c' },
  5: { hi: '#fff3b8', mid: '#e8b12c', lo: '#7a4e06' },
};

/** Scout medal: a compass rose on a round plate, bronze / silver / gold by tier. */
export function ScoutMedal({ friends, size = 84, locked = false }: { friends: number; size?: number; locked?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const m = METAL[friends] ?? METAL[1];
  const rays = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`inv-medal ${locked ? 'locked' : ''}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}m`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={m.hi} /><stop offset="0.5" stopColor={m.mid} /><stop offset="1" stopColor={m.lo} />
        </linearGradient>
        <radialGradient id={`${id}f`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#2c2352" /><stop offset="1" stopColor="#120d28" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill={`url(#${id}m)`} />
      <circle cx="50" cy="50" r="38" fill={`url(#${id}f)`} stroke={m.lo} strokeWidth="1.2" />
      <circle cx="50" cy="50" r="31" fill="none" stroke={m.mid} strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="2 3" />
      {rays.map(deg => {
        const long = deg % 90 === 0;
        const r = long ? 30 : 19;
        return (
          <path key={deg} transform={`rotate(${deg} 50 50)`} fill={deg % 90 === 0 ? `url(#${id}m)` : m.mid}
            d={`M50 ${50 - r} L${long ? 55 : 53.5} 50 L50 52 L${long ? 45 : 46.5} 50 Z`} />
        );
      })}
      <circle cx="50" cy="50" r="4.2" fill={m.hi} stroke={m.lo} strokeWidth="1" />
      <text x="50" y="22.5" textAnchor="middle" fontSize="7" fontWeight="800" fill={m.hi} fontFamily="Outfit, Inter, sans-serif">N</text>
    </svg>
  );
}

/** Profile card: the racer's own invite link and the road to the Scout badges. */
export default function InviteCard({ onMintBeta }: { onMintBeta: () => void }) {
  const [invite, setInvite] = useState<PlayerInvite | null>(null);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let live = true;
    testSeason.invite()
      .then(v => live && setInvite(v))
      .catch(e => live && setError({ code: e instanceof ApiError ? e.code : '', message: e instanceof Error ? e.message : 'Could not load your invite link.' }));
    return () => { live = false; };
  }, []);

  // open: no invites needed. unknown_action: the site is newer than the game server (deploy pending).
  if (invite?.open || error?.code === 'unknown_action') return null;

  const link = invite && !invite.open ? `https://pangsrally.com/?invite=${invite.code}` : '';
  const left = invite && !invite.open ? invite.places - invite.used : 0;
  const raced = invite && !invite.open ? invite.raced : 0;
  const next = SCOUT_BADGES.find(b => b.friends > raced);
  const tweet = `Racing Pangolins in the Pangs Rally Beta Season 🏁 It's invite-only, and I've got a spot for you:`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the link is on screen to copy by hand */ }
  };

  return (
    <article className="inv-card">
      <div className="inv-top">
        <div className="inv-text">
          <span className="bdg-eyebrow">Invite friends</span>
          <h3>Bring your crew</h3>
          <p>The Beta Season is invite-only. Your link lets <b>{invite && !invite.open ? invite.places : 5}</b> friends in. Each friend who joins and runs a race moves you toward the Scout badges.</p>
        </div>
        {error ? (
          <div className="inv-link">
            {error.code === 'beta_required' ? (
              <>
                <small>Claim your free Beta pass to get your own invite link.</small>
                <button className="btn btn-primary" onClick={onMintBeta}>Claim my Beta pass</button>
              </>
            ) : <small>{error.message}</small>}
          </div>
        ) : !invite || invite.open ? (
          <div className="inv-link"><div className="rr-spinner" /></div>
        ) : (
          <div className="inv-link">
            <div className="inv-code">
              <code title={link}>{invite.code}</code>
              <button className="btn btn-primary" onClick={copy} disabled={left <= 0}>{copied ? 'Copied!' : 'Copy link'}</button>
              <a className="btn btn-outline" href={`https://x.com/intent/post?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(link)}`} target="_blank" rel="noopener noreferrer">Share on X</a>
            </div>
            <div className="inv-places" aria-label={`${invite.used} of ${invite.places} places used`}>
              {Array.from({ length: invite.places }, (_, i) => <span key={i} className={i < raced ? 'raced' : i < invite.used ? 'joined' : ''} />)}
            </div>
            <small>
              {left > 0 ? `${left} of ${invite.places} places left` : 'All places taken'}
              {' · '}{invite.joined} joined · {raced} raced
            </small>
          </div>
        )}
      </div>
      <ul className="inv-road">
        {SCOUT_BADGES.map(b => {
          const earned = raced >= b.friends;
          const togo = b.friends - raced;
          return (
            <li key={b.friends} className={`${earned ? 'earned' : ''} ${next?.friends === b.friends ? 'next' : ''}`}>
              <ScoutMedal friends={b.friends} size={76} locked={!earned} />
              <strong>{b.name}</strong>
              <small>{earned ? 'Earned' : next?.friends === b.friends ? `${togo} more ${togo === 1 ? 'friend' : 'friends'}` : `${b.friends} ${b.friends === 1 ? 'friend' : 'friends'}`}</small>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
