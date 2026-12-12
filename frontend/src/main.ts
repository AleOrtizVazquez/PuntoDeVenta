import { registerLocaleData } from '@angular/common';
import esMX from '@angular/common/locales/es-MX';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

registerLocaleData(esMX);
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
