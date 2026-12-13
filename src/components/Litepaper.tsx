import React from 'react';

const Litepaper: React.FC = () => {
  return (
    <div className="litepaper-container">
      <div className="litepaper-header">
        <h1>Pangs Rally: The Vision</h1>
        <p className="litepaper-subtitle">A sustainable Web3 ecosystem powered by competitive racing, breeding, and strategic tokenomics.</p>
      </div>

      <div className="litepaper-content glass-panel">
        
        <div style={{ width: '100%', marginBottom: '40px', overflow: 'hidden', borderRadius: '16px', border: '2px solid rgba(255,126,39,0.3)', boxShadow: '0 0 25px rgba(255,126,39,0.15)' }}>
          <img src="/racersphoto.webp" alt="Pangs Rally Racers" loading="lazy" style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }} />
        </div>

        <section className="lp-section">
          <h2>1. Introduction</h2>
          <p>
            Pangs Rally is an immersive racing ecosystem built on the Robinhood chain.
            Our exclusive <strong>Genesis Collection</strong> of 3,333 unique Racing Pangolins will be
            available to mint directly on our website. These Genesis NFTs are your ultimate ticket to the Pangs Rally universe,
            granting you access to races, rewards, and future breeding events. Our <strong>upcoming game token</strong> launches
            after the NFT mints are complete.
          </p>
          <p>
            <strong>There is no Pangs Rally token yet.</strong> Until we announce the launch on our official channels,
            any token or contract address presented as ours is not ours.
          </p>
        </section>

        <div className="divider"></div>

        <section className="lp-section">
          <h2>2. Racing & Rooms</h2>

          <div className="lp-card">
            <h3>Beta Season (Live Now)</h3>
            <p>
              Before the mint, invited players can race: connect MetaMask, sign a free message, claim the free <strong>Beta pass</strong> NFT
              (you only pay network gas on Robinhood Chain), and run up to <strong>5 races per day</strong> against bots or other players.
              Every pangolin races on equal stats, so luck decides, and every finish earns
              <strong> season points</strong> on the Beta Season leaderboard. The Beta pass is a test pass: we make no promises about future rewards or value.
            </p>
          </div>

          <div className="lp-card">
            <h3>Daily Free Races</h3>
            <p>
              Every Genesis Pangolin is entitled to <strong>5 Free Races per day</strong>. During this phase, you can enter 
              the "Free Room" and compete to earn <strong>our upcoming token</strong> based on your finishing position. 
              This ensures every holder has a daily opportunity to build their wealth within the ecosystem.
            </p>
          </div>

          <div className="lp-card">
            <h3>Premium Racing (Locked)</h3>
            <p>
              As the ecosystem matures, higher stakes racing rooms will unlock. These rooms will require an <strong>entry fee in our upcoming token</strong>. 
              The competitive edge: <strong>90% of the total collected entry fees</strong> are distributed amongst the winners. 
              The remaining 10% is routed to the ecosystem treasury to sustain long term rewards, operations, and development.
            </p>
          </div>
        </section>

        <div className="divider"></div>

        <section className="lp-section">
          <h2>3. Tokenomics (Coming Soon)</h2>
          <p>
            Our <strong>upcoming game token</strong> will be the core of our economy, and it launches only after the NFT mints.
            The full tokenomics will be shared on our official channels before launch.
          </p>
        </section>

        <div className="divider"></div>

        <section className="lp-section">
          <h2>4. Breeding & Genetics (Coming Soon)</h2>
          <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', alignItems: 'center' }}>
            <div style={{ width: '45%' }}>
              <img src="/nft-images/4.webp" alt="Pangolin Father" style={{width: '100%', borderRadius: '12px', background: 'var(--bg-dark)', border: '1px solid rgba(255,255,255,0.1)'}} />
            </div>
            <div style={{ fontSize: '2rem', color: 'var(--pangs-orange)', fontWeight: 'bold' }}>+</div>
            <div style={{ width: '45%' }}>
              <img src="/nft-images/5.webp" alt="Pangolin Mother" style={{width: '100%', borderRadius: '12px', background: 'var(--bg-dark)', border: '1px solid rgba(255,255,255,0.1)'}} />
            </div>
          </div>
          <p>
            The Laboratory will soon open its doors. Owners holding both Male and Female Pangolins will be able 
            to breed them to create an entirely new generation of <strong>Newborn Pangolins</strong>!
          </p>
          <ul className="lp-list">
            <li>Breeding will cost a set amount of our upcoming token.</li>
            <li>Each Genesis Pangolin has a strict maximum limit of <strong>7 breeding cycles</strong> to prevent overpopulation.</li>
            <li>Newborns will feature unique genetics, traits, and stats inherited from their parents, offering entirely new racing strategies.</li>
          </ul>
        </section>

        <div className="divider"></div>

        <section className="lp-section">
          <h2>5. Progression & Seasons</h2>
          
          <div className="lp-card">
            <h3>Leveling System</h3>
            <p>
              Your Pangolins aren't static. By participating in races and achieving podium finishes, your NFT will 
              gain experience. You can then pay a fee in our upcoming token to <strong>Level Up</strong> your Pangolin, permanently 
              enhancing its racing capabilities and unlocking higher tier tracks.
            </p>
          </div>

          <div className="lp-card">
            <h3>Seasonal Tournaments & Leaderboards</h3>
            <p>
              Pangs Rally is highly competitive. Soon, the Global Leaderboard will go live. 
              Top racers dominating the tracks will receive massive airdrops of our upcoming token and other exclusive rewards 
              at the end of each Racing Season.
            </p>
          </div>
        </section>

        <div className="divider"></div>

        <section className="lp-section">
          <h2>6. Multi Tier Referral System</h2>
          <p>
            Growth is rewarded in the Pangs Rally ecosystem. Our onchain multi tier referral system allows players to 
            earn passive income by expanding the racing community.
          </p>
          <ul className="lp-list">
            <li><strong>Direct Referrals (Tier 1):</strong> Create a custom referral code. When a new player uses your code to breed or spend our upcoming token in the ecosystem, you receive a direct percentage cut of their fees instantly.</li>
            <li><strong>Secondary Referrals (Tier 2):</strong> If the players you invited go on to invite others, you also earn a secondary commission from this extended network's activity, creating a sustainable loop of passive yield.</li>
          </ul>
        </section>

        <div className="litepaper-footer">
          <p>Welcome to the ultimate Web3 racing ecosystem.</p>
        </div>

      </div>
    </div>
  );
};

export default Litepaper;
