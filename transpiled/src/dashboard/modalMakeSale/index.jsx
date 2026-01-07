// AUTO-GENERATED from modalMakeSale/index.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import TraitModalMakeSaleScpsModal from './scpsModal';
import TraitSharedModal from '../shared/modal';

const Component = ({ prps, traitPrps, ...rest }) => {
  return (
    <TraitSharedModal scope={"modalMakeSale"} prps={{"itemName":"","itemPrice":0,"itemQuantity":0,"path":"dashboard/modalMakeSale/index.json", ...prps}} traitPrps={{"prpsContainer":{"height":"auto"},"wgts":[{"type":"containerSimple","prps":{},"wgts":[{"type":"containerSimple","prps":{"gap":"12px"},"wgts":[{"type":"label","prps":{"color":"accentLight","cpt":"Make Sale","fontSize":"36px"}},{"traits":[{"trait":"modalMakeSale/receipt","traitPrps":{}}]},{"traits":[{"trait":"modalMakeSale/inputItemName","traitPrps":{}}]},{"traits":[{"trait":"modalMakeSale/inputItemQuantity","traitPrps":{}}]}]},{"type":"containerSimple","prps":{"dir":"horizontal","mainAxisAlign":"start","crossAxisAlign":"center","marginTop":"36px"},"wgts":[{"traits":[{"trait":"shared/button","traitPrps":{"icon":"close","cpt":"Cancel","prpsContainer":{"dir":"horizontal"},"color":"teal","fireScript":{"actions":[{"type":"setState","target":"||modalMakeSale||","key":"vis","value":false}]}}}]},{"relId":"btnAddAnother","traits":[{"trait":"modalMakeSale/btnAddAnother","traitPrps":{}}],"prps":{"marginLeft":"auto"}},{"relId":"btnOk","traits":[{"trait":"modalMakeSale/btnOk","traitPrps":{}}]}]}]}]}} {...rest} traits={[
      { trait: TraitModalMakeSaleScpsModal, traitPrps: {} }
    ]} />
  );
};

export default Component;
