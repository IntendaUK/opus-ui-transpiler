// AUTO-GENERATED from modalMakeSale/inputItemQuantity.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import { ContainerSimple } from '@intenda/opus-ui';
import { Input, Label } from '@intenda/opus-ui-components';

const Component = ({ prps, traitPrps, ...rest }) => {
  return (
  <ContainerSimple prps={{"dir":"horizontal","mainAxisAlign":"space-between","backgroundPosition":"","crossAxisAlign":"center","path":"dashboard/modalMakeSale/inputItemQuantity.json", ...prps}} {...rest}>
    <Label prps={{"cpt":"Item Name","color":"primaryYellow","width":`40%`,"path":"dashboard/modalMakeSale/inputItemQuantity.json"}} />
    <Input relId={"itemQuantity"} prps={{"color":"secondaryYellow","dataType":"integer","placeholder":"Quantity Sold...","hideNumberArrows":true,"width":`60%`,"flows":[{"to":"||modalMakeSale||","toKey":"itemQuantity"}],"scps":[{"triggers":[{"event":"onKeyDown","match":[{"comparison":"isTruthy","value":"((event.shiftDown))"},{"comment":"enter","operator":"isEqual","value":"((event.keyCode))","compareValue":13}]}],"actions":[{"type":"setState","target":"||modal.btnOk||","key":"clicked","value":true}]},{"triggers":[{"event":"onKeyDown","match":[{"comparison":"isFalsy","value":"((event.shiftDown))"},{"comment":"enter","operator":"isEqual","value":"((event.keyCode))","compareValue":13}]}],"actions":[{"type":"setState","target":"||modal.btnAddAnother||","key":"clicked","value":true}]},{"triggers":[{"event":"onKeyDown","match":[{"comment":"esc","operator":"isEqual","value":"((event.keyCode))","compareValue":27},{"operator":"isTruthy","key":"vis"}]}],"actions":[{"type":"setState","target":"||modal||","key":"vis","value":false},{"type":"setState","target":"POPUP1","key":"display","value":false}]}],"path":"dashboard/modalMakeSale/inputItemQuantity.json"}} />
  </ContainerSimple>
  );
};

export default Component;
