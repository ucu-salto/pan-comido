import { Component, OnInit } from '@angular/core';
import { IonCard, IonCardContent, IonText, IonInput, IonSelect, IonSelectOption, IonButton } from '@ionic/angular';

@Component({
  selector: 'app-usuario-form',
  templateUrl: './usuario-form.form.html',
  styleUrls: ['./usuario-form.form.scss'],
  imports: [IonCard, IonCardContent, IonText, IonInput, IonSelect, IonSelectOption, IonButton],
})
export class UsuarioFormForm implements OnInit {
  constructor() {}

  ngOnInit() {}
}
