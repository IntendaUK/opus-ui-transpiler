// AUTO-GENERATED from modalMakeSale/receipt.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import { ContainerSimple } from '@intenda/opus-ui';
import { Label, Repeater } from '@intenda/opus-ui-components';

const Component = ({ prps, traitPrps, ...rest }) => {
  return (
  <ContainerSimple prps={{"roundedBorders":true,"backgroundColor":"primaryOrange","padding":true,"paddingSize":"smallPadding","borderRadius":"12px","path":"dashboard/modalMakeSale/receipt.json", ...prps}} {...rest}>
    <Repeater relId={"receiptRepeater"} prps={{"staticData":[],"rowMda":{"type":"containerSimple","prps":{"dir":"horizontal","mainAxisAlign":"start","crossAxisAlign":"center"},"wgts":[{"type":"label","prps":{"cpt":"((rowData.itemName))","fontSize":"18px","color":"darkText","width":`40%`}},{"type":"label","prps":{"cpt":"@ ₱((rowData.itemPrice))","fontSize":"18px","color":"darkText","flexSize":1,"width":`20%`}},{"type":"label","prps":{"cpt":"x ((rowData.itemQuantity))","fontSize":"18px","color":"darkText","flexSize":1,"width":`20%`}},{"type":"label","prps":{"cpt":"= ₱((rowData.saleTotal))","fontSize":"18px","color":"darkText","flexSize":1,"width":`20%`,"bold":true}}]},"path":"dashboard/modalMakeSale/receipt.json"}} />
    <ContainerSimple prps={{"backgroundColor":"primaryTeal","borderRadius":"12px","height":"46px","roundedBorders":true,"mainAxisAlign":"center","crossAxisAlign":"center","padding":true,"paddingSize":"0px smallPadding","marginLeft":"auto","marginTop":"12px","path":"dashboard/modalMakeSale/receipt.json"}}>
      <Label prps={{"cpt":"Total Sales: ₱","color":"accentLight","fontSize":"24px","flows":[{"from":"||modal.receiptRepeater||","fromKey":"staticData","toKey":"cpt","mapFunctionString":"v => `Receipt Total: ₱${v.reduce( (p, n) => p + n.saleTotal, 0)}`"}],"path":"dashboard/modalMakeSale/receipt.json"}} />
    </ContainerSimple>
  </ContainerSimple>
  );
};

export default Component;
