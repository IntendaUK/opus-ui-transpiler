// AUTO-GENERATED from shared/button.json
import React from 'react';
import { ExternalComponent, Component } from '@intenda/opus-ui';
import { Container } from '@intenda/opus-ui';
import { Icon, Label } from '@intenda/opus-ui-components';

const Component = ({ prps, traitPrps, ...rest }) => {
  const { icon, cpt, fireScript, prpsContainer = {}, prpsIcon = {}, color = "blue", bgColorOptions = {"hoverOn":{"blue":"secondaryOpusBlue","red":"darkred","grey":"hsl(var(--colors-mediumGrey-hs), 40%)","green":"hsl(var(--colors-seaGreen-hs), 30%)","orange":"hsl(var(--colors-primaryOrange-hs), 45%)","teal":"secondaryTeal"},"hoverOff":{"blue":"primaryOpusBlue","red":"red","grey":"mediumGrey","green":"hsl(var(--colors-seaGreen-hs), 35%)","orange":"primaryOrange","teal":"primaryTeal"}}, bgHoverOff, bgHoverOn } = traitPrps;
  return (
  <Container prps={{"roundedBorders":true,"hasShadow":true,"margin":"4px","padding":true,"paddingSize":"smallPadding","canHover":true,"backgroundColor":`${bgHoverOff}`,"canClick":true,"fireScript":fireScript,"gap":"smallPadding","hoverPrps":{"on":{"backgroundColor":`${bgHoverOn}`},"off":{"backgroundColor":`${bgHoverOff}`}},"path":"dashboard/shared/button.json",...prpsContainer, ...prps}} {...rest}>
    {!!cpt && <Label prps={{"cpt":`${cpt}`,"color":"accentLight","path":"dashboard/shared/button.json"}} />}
    {!!icon && <Icon prps={{"value":`${icon}`,"color":"accentLight","path":"dashboard/shared/button.json",...prpsIcon}} />}
  </Container>
  );
};

export default Component;
