// AUTO-GENERATED from shared/modal.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import { ContainerSimple } from '@intenda/opus-ui';

const Component = ({ prps, traitPrps, ...rest }) => {
  const { prpsContainer = {}, wgts = [], wgtsToolbar = [] } = traitPrps;
  return (
  <ContainerSimple scope={"modal"} container={"root"} prps={{"vis":false,"width":`100%`,"height":`100%`,"position":"absolute","left":"0px","top":"0px","backgroundColor":"rgba(255, 255, 255, 0.1)","backdropFilter":"blur(6px)","mainAxisAlign":"center","crossAxisAlign":"center","zIndex":2,"path":"dashboard/shared/modal.json", ...prps}} {...rest}>
    <ContainerSimple prps={{"roundedBorders":true,"borderRadius":"12px","backgroundColor":"accentDark","padding":true,"paddingSize":"mediumPadding","width":`50%`,"height":`70%`,"gap":"24px","path":"dashboard/shared/modal.json",...prpsContainer}}>
      <Component mda={wgts} />
      <Component mda={wgts} />
    </ContainerSimple>
  </ContainerSimple>
  );
};

export default Component;
