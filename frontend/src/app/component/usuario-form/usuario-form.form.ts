import { Component, input, linkedSignal, OnInit, output, signal } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonGrid,
  IonRow,
  IonCol,
  IonTitle,
  IonText,
  IonRouterLink,
} from '@ionic/angular';
import { UsuarioInput } from '../../models/usuarios-models';
import { FormsModule, type NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.form.html',
  styleUrls: ['./usuario-form.form.scss'],
  imports: [
    IonCard,
    IonCardContent,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonGrid,
    IonRow,
    IonCol,
    IonTitle,
    IonText,
    FormsModule,
    IonRouterLink,
    RouterLink,
  ],
})
export class UsuarioFormForm implements OnInit {
  public usuarioInicial = input.required<UsuarioInput>();

  public usuarioModel = linkedSignal<UsuarioInput>(() => ({ ...this.usuarioInicial() }));

  public mensajeError = input<string | null>(null);
  public errorValidacion = signal<string | null>(null);

  constructor() {}

  ngOnInit() {}

  public guardado = output<UsuarioInput>();

  public emitGuardado(form: NgForm) {
    this.errorValidacion.set(null);

    if (form.invalid) {
      this.errorValidacion.set('Datos del formulario inválidos');
      form.control.markAllAsTouched();
      return;
    }

    this.guardado.emit({ ...this.usuarioModel() });
  }
}
