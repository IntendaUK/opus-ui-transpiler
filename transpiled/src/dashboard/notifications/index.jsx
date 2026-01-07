// AUTO-GENERATED from notifications/index.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import { Container } from '@intenda/opus-ui';
import { Notifications } from '@intenda/opus-ui-components';

const Component = ({ prps, traitPrps, ...rest }) => {
  return (
  <Container prps={{"position":"absolute","bottom":"smallPadding","right":"smallPadding","zIndex":3,"pointerEvents":"none","overflow":"hidden","path":"dashboard/notifications/index.json", ...prps}} {...rest}>
    <Notifications id={"NOTIFICATIONS"} prps={{"colorBackgroundInfo":"primaryOrange","colorBackgroundWarning":"warning","colorBackgroundDanger":"error","colorBackgroundSuccess":"success","prpsLabel":{"color":"primaryText"},"path":"dashboard/notifications/index.json"}} />
  </Container>
  );
};

export default Component;
