// AUTO-GENERATED from modalMakeSale/scpsModal.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import { Label } from '@intenda/opus-ui-components';

const Component = ({ prps, traitPrps, ...rest }) => {
  return (
  <Label prps={{"scps":[{"triggers":[{"event":"onGlobalKeyDown","match":[{"comment":"enter","operator":"isEqual","value":"((event.keyCode))","compareValue":13},{"operator":"isFalsy","key":"vis"}]}],"actions":[{"type":"setState","key":"vis","value":true}]},{"triggers":[{"event":"onGlobalKeyDown","match":[{"comment":"esc","operator":"isEqual","value":"((event.keyCode))","compareValue":27},{"operator":"isTruthy","key":"vis"}]}],"actions":[{"type":"setState","key":"vis","value":false}]},{"triggers":[{"event":"onGlobalKeyDown","match":[{"comment":"enter","operator":"isEqual","value":"((event.keyCode))","compareValue":13},{"operator":"isTruthy","key":"vis"}]}],"actions":[{"type":"setState","target":"||modal.btnOk||","key":"clicked","value":true}]}],"path":"dashboard/modalMakeSale/scpsModal.json", ...prps}} {...rest} />
  );
};

export default Component;
