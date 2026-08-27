import React from 'react';
import coatOfArms from './coat-of-arms-nigeria.svg';

const css = `
  .nhc-icon {
    width: 30px;
    height: 30px;
    object-fit: contain;
    display: block;
  }
`;

/** Compact emblem shown in the admin sidebar. */
export default function NigeriaIcon() {
  return (
    <React.Fragment>
      <style>{css}</style>
      <img
        className="nhc-icon"
        src={coatOfArms}
        alt="Nigeria High Commission"
      />
    </React.Fragment>
  );
}
