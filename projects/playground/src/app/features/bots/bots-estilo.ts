import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { GfIconComponent, rotateCcwIcon } from 'glyphflow';
import { PALETAS, PALETA_IDS } from './bots-datos';
import { BotsEstado } from './bots-estado';

/**
 * La franja de piel y color bajo el bot del escenario. Antes la piel vivía dentro del panel de ajustes, cerrado y detrás de un botón de
 * solo icono: quien no lo abría no sabía que el bot tenía otros colores.
 *
 * Piel y color son dos controles distintos porque hacen cosas distintas: en fantasma, gato, pulpo, tofu y mochi el color lo trae la
 * PIEL; la paleta solo tiñe donde el cuerpo es de material (el robot). Por eso la fila de color solo sale ahí (`admitePaleta`), en vez de
 * ofrecer círculos que en cinco de seis formas no cambian nada.
 *
 * Vive aparte del escenario por el presupuesto de CSS del componente (8 kB) y porque no necesita saber nada del reproductor: habla con la
 * página por `BotsEstado`, como las demás regiones.
 */
@Component({
  selector: 'app-bots-estilo',
  imports: [GfIconComponent, TranslocoPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bots-estilo.html',
  styleUrl: './bots-estilo.css',
})
export class BotsEstilo {
  protected readonly e = inject(BotsEstado);
  protected readonly paletaIds = PALETA_IDS;
  protected readonly paletas = PALETAS;
  protected readonly iconoOriginal = rotateCcwIcon;
}
