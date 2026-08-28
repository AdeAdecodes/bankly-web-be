import React from 'react';
import coatOfArms from './coat-of-arms-nigeria.svg';

const css = `
  .nhc-logo {
    display: flex;
    align-items: center;
    gap: 14px;
    text-align: left;
  }
  .nhc-logo__emblem {
    width: 60px;
    height: 60px;
    object-fit: contain;
    flex-shrink: 0;
  }
  .nhc-logo__name {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 21px;
    line-height: 1.15;
    color: var(--theme-elevation-1000);
  }
  .nhc-logo__sub {
    margin-top: 4px;
    font-size: 11px;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--theme-elevation-600);
  }
`;

/** Full brand lock-up shown on the admin login / create-first-user screens. */
export default function NigeriaLogo() {
  return (
    <div className="nhc-logo">
      <style>{css}</style>
      <img
        className="nhc-logo__emblem"
        src={coatOfArms}
        alt="Coat of arms of the Federal Republic of Nigeria"
      />
      <div>
        <div className="nhc-logo__name">Nigeria High Commission</div>
        <div className="nhc-logo__sub">
          Canberra · Australia &amp; the Oceanic States
        </div>
      </div>
    </div>
  );
}
