// AUTO-GENERATED from appDashboard.json
import React from 'react';
import { ExternalComponent } from '@intenda/opus-ui';
import { Container, ContainerSimple } from '@intenda/opus-ui';
import { Image, Label } from '@intenda/opus-ui-components';
import TraitDataManagerIndex from './dataManager/index';
import TraitModalCapturePrice from './modalCapturePrice';
import TraitModalConfigurePrices from './modalConfigurePrices';
import TraitModalMakeSaleIndex from './modalMakeSale/index';
import TraitNotificationsIndex from './notifications/index';
import TraitSalesViewIndex from './salesView/index';
import TraitSharedButton from './shared/button';

const Component = ExternalComponent(() => {
	return (
		<ContainerSimple
			prps={{
				singlePage: true,
				mainAxisAlign: 'start',
				crossAxisAlign: 'center',
				padding: true,
				backgroundColor: 'lightBackground',
				path: 'dashboard/appDashboard.json'
			}}
		>
			<ContainerSimple
				prps={{
					crossAxisAlign: 'center',
					width: '100%',
					path: 'dashboard/appDashboard.json'
				}}
			>
				<Label
					prps={{
						cpt: 'Maya Bee Bites',
						color: 'primaryOrange',
						fontSize: '72px',
						bold: true,
						path: 'dashboard/appDashboard.json'
					}}
				/>
				<Container
					prps={{
						canClick: true,
						height: '120px',
						position: 'absolute',
						left: '0px',
						top: '0px',
						fireScript: {
							actions: [
								{
									type: 'setVariable',
									name: 'temp',
									value: "{{eval.localStorage.removeItem('itemSales')}}"
								}
							]
						},
						path: 'dashboard/appDashboard.json'
					}}
				>
					<Image
						prps={{
							value: 'images/logo.png',
							imageHeight: '120px',
							path: 'dashboard/appDashboard.json'
						}}
					/>
				</Container>
				<Label
					prps={{
						cpt: '[point of sales]',
						italic: true,
						color: 'primaryTeal',
						marginTop: '12px',
						fontSize: '18px',
						path: 'dashboard/appDashboard.json'
					}}
				/>
				<TraitSharedButton
					prps={{
						position: 'absolute',
						right: '0px',
						top: 'calc(50% - 20px)',
						transform: 'translateY(-50%)',
						path: 'dashboard/appDashboard.json'
					}}
					traitPrps={{
						icon: 'settings',
						color: 'teal',
						fireScript: {
							actions: [
								{
									type: 'setState',
									target: '||modalConfigurePrices||',
									key: 'vis',
									value: true
								}
							]
						}
					}}
				/>
				<TraitSharedButton
					prps={{
						position: 'absolute',
						right: '64px',
						top: 'calc(50% - 20px)',
						transform: 'translateY(-50%)',
						path: 'dashboard/appDashboard.json'
					}}
					traitPrps={{
						icon: 'content_copy',
						color: 'teal',
						fireScript: {
							actions: [
								{
									type: 'copyToClipboard',
									value:
										"{{eval.   const itemSales = {{state.||dataManager||.dataSales}};   const formattedSales = itemSales.map(sale => `${sale.itemName}\t${sale.itemPrice}\t${sale.itemQuantity}\t${sale.saleTotal}`).join('\\n');   formattedSales; }}"
								},
								{
									type: 'showNotification',
									msg: 'Sales copied to clipboard'
								}
							]
						}
					}}
				/>
			</ContainerSimple>
			<TraitSalesViewIndex prps={{ path: 'dashboard/appDashboard.json' }} />
			<ContainerSimple
				prps={{
					marginTop: '36px',
					height: 'auto',
					crossAxisAlign: 'center',
					mainAxisAlign: 'space-between',
					width: '100%',
					dir: 'horizontal',
					path: 'dashboard/appDashboard.json'
				}}
			>
				<TraitSharedButton
					prps={{ path: 'dashboard/appDashboard.json' }}
					traitPrps={{
						icon: 'add',
						cpt: 'Make Sale',
						color: 'teal',
						prpsContainer: { dir: 'horizontal' },
						fireScript: {
							actions: [
								{
									type: 'setState',
									target: '||modalMakeSale||',
									key: 'vis',
									value: true
								}
							]
						}
					}}
				/>
				<ContainerSimple
					prps={{
						backgroundColor: 'primaryTeal',
						borderRadius: '12px',
						height: '46px',
						roundedBorders: true,
						mainAxisAlign: 'center',
						crossAxisAlign: 'center',
						padding: true,
						paddingSize: '0px smallPadding',
						path: 'dashboard/appDashboard.json'
					}}
				>
					<Label
						prps={{
							cpt: 'Total Sales: ₱',
							color: 'accentLight',
							fontSize: '24px',
							flows: [
								{
									from: '||dataManager||',
									fromKey: 'totalSales',
									toKey: 'cpt',
									mapFunctionString: 'v => `Total Sales: ₱${v}`'
								}
							],
							path: 'dashboard/appDashboard.json'
						}}
					/>
				</ContainerSimple>
			</ContainerSimple>
			<TraitModalMakeSaleIndex
				scope={'modalMakeSale'}
				prps={{ path: 'dashboard/appDashboard.json' }}
			/>
			<TraitModalConfigurePrices
				scope={'modalConfigurePrices'}
				prps={{ path: 'dashboard/appDashboard.json' }}
			/>
			<TraitModalCapturePrice
				scope={'modalCapturePrice'}
				prps={{ path: 'dashboard/appDashboard.json' }}
			/>
			<TraitDataManagerIndex
				scope={'dataManager'}
				prps={{ path: 'dashboard/appDashboard.json' }}
			/>
			<TraitNotificationsIndex prps={{ path: 'dashboard/appDashboard.json' }} />
		</ContainerSimple>
	);
});

export default Component;
