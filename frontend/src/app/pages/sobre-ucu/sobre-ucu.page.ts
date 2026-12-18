import { Component } from '@angular/core';
import {
  IonBadge,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonIcon,
  IonRow,
} from '@ionic/angular';

type Equipo = 'PROFESORES' | 'TESTING' | 'INFRAESTRUCTURA' | 'DESARROLLO';

// Una persona que trabajó en la app
interface Integrante {
  nombre: string;
  rol: string;
  area: string; // solo para los profesores
  equipo: Equipo;
  lider: boolean;
  foto: string; // si está vacío se muestra un ícono
}

// Los equipos en el orden en que se muestran
const EQUIPOS = [
  { id: 'PROFESORES', titulo: 'Profesores' },
  { id: 'TESTING', titulo: 'Equipo de testing' },
  { id: 'INFRAESTRUCTURA', titulo: 'Equipo de infraestructura' },
  { id: 'DESARROLLO', titulo: 'Equipo de desarrollo' },
];

// Personas que trabajaron en la app (el área es solo para los profesores)
const INTEGRANTES: Integrante[] = [
  {
    nombre: 'Jorge Melnik',
    rol: 'Profesor',
    area: 'Desarrollo',
    equipo: 'PROFESORES',
    lider: false,
    foto: 'assets/images/equipo/jorge-melnik.jpg',
  },
  {
    nombre: 'Fernando Quevedo',
    rol: 'Profesor',
    area: 'Infraestructura',
    equipo: 'PROFESORES',
    lider: false,
    foto: 'assets/images/equipo/fernando-quevedo.jpg',
  },
  {
    nombre: 'Nicolas Reina',
    rol: 'Profesor',
    area: 'Testing',
    equipo: 'PROFESORES',
    lider: false,
    foto: 'assets/images/equipo/nicolas-reina.jpg',
  },
  {
    nombre: 'Lucas Chiappini',
    rol: 'Líder de testing',
    area: '',
    equipo: 'TESTING',
    lider: true,
    foto: 'assets/images/equipo/lucas-chiappini.jpg',
  },
  {
    nombre: 'Alejandro Erburo',
    rol: 'Tester',
    area: '',
    equipo: 'TESTING',
    lider: false,
    foto: 'assets/images/equipo/alejandro-erburo.jpg',
  },
  {
    nombre: 'Andres Beloqui',
    rol: 'Tester',
    area: '',
    equipo: 'TESTING',
    lider: false,
    foto: 'assets/images/equipo/andres-beloqui.jpg',
  },
  {
    nombre: 'Ignacio Silva',
    rol: 'Tester',
    area: '',
    equipo: 'TESTING',
    lider: false,
    foto: 'assets/images/equipo/ignacio-silva.jpg',
  },
  {
    nombre: 'Matias Bianchi',
    rol: 'Tester',
    area: '',
    equipo: 'TESTING',
    lider: false,
    foto: 'assets/images/equipo/matias-bianchi.jpg',
  },
  {
    nombre: 'Jeremias Gonzales',
    rol: 'Tester',
    area: '',
    equipo: 'TESTING',
    lider: false,
    foto: 'assets/images/equipo/jeremias-gonzales.jpg',
  },
  {
    nombre: 'Emanuel Aristov',
    rol: 'Líder de infraestructura',
    area: '',
    equipo: 'INFRAESTRUCTURA',
    lider: true,
    foto: 'assets/images/equipo/emanuel-aristov.jpg',
  },
  {
    nombre: 'Nicolas Diaz',
    rol: 'Infraestructura',
    area: '',
    equipo: 'INFRAESTRUCTURA',
    lider: false,
    foto: 'assets/images/equipo/nicolas-diaz.jpg',
  },
  {
    nombre: 'Rodrigo Godoy',
    rol: 'Infraestructura',
    area: '',
    equipo: 'INFRAESTRUCTURA',
    lider: false,
    foto: 'assets/images/equipo/rodrigo-godoy.jpg',
  },
  {
    nombre: 'Tamara Flores',
    rol: 'Infraestructura',
    area: '',
    equipo: 'INFRAESTRUCTURA',
    lider: false,
    foto: 'assets/images/equipo/tamara-flores.jpg',
  },
  {
    nombre: 'Agustin Cigaran',
    rol: 'Líder de desarrollo',
    area: '',
    equipo: 'DESARROLLO',
    lider: true,
    foto: 'assets/images/equipo/agustin-cigaran.jpg',
  },
  {
    nombre: 'Alessio Moreira',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/alessio-moreira.jpg',
  },
  {
    nombre: 'Felipe Galuzzo',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/felipe-galuzzo.jpg',
  },
  {
    nombre: 'Felipe Castillo',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/felipe-castillo.jpg',
  },
  {
    nombre: 'Joaquin Bistolfi',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/joaquin-bistolfi.jpg',
  },
  {
    nombre: 'Nazareno Dutra',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/nazareno-dutra.jpg',
  },
  {
    nombre: 'Renzo Beretta',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/renzo-beretta.jpg',
  },
  {
    nombre: 'Valentina Blanco',
    rol: 'Desarrolladora',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/valentina-blanco.jpg',
  },
  {
    nombre: 'Lautaro Pereira',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/lautaro-pereira.jpg',
  },
  {
    nombre: 'Joaquin Diaz',
    rol: 'Desarrollador',
    area: '',
    equipo: 'DESARROLLO',
    lider: false,
    foto: 'assets/images/equipo/joaquin-diaz.jpg',
  },
];

@Component({
  selector: 'app-sobre-ucu',
  templateUrl: './sobre-ucu.page.html',
  styleUrls: ['./sobre-ucu.page.scss'],
  imports: [
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonBadge,
    IonIcon,
  ],
})
export class SobreUcuPage {
  public equipos = EQUIPOS;

  // Devuelve los integrantes de un equipo, con el líder primero
  public integrantesDe(equipo: string): Integrante[] {
    const lideres = INTEGRANTES.filter((integrante) => integrante.equipo === equipo && integrante.lider);
    const resto = INTEGRANTES.filter((integrante) => integrante.equipo === equipo && !integrante.lider);
    return lideres.concat(resto);
  }
}
