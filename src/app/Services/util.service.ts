import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { forkJoin, Observable, ReplaySubject } from 'rxjs';
import { environment } from '../../environments/environment';
declare const CryptoJS: any;

@Injectable({ providedIn: 'root' })
export class UtilService {
  Encrypt(data: any): any {
    const json = JSON.stringify(data);
    return CryptoJS.AES.encrypt(json, environment.encKey);
  }
  Decrypt(encData: any): any {
    const bytes = CryptoJS.AES.decrypt(encData.toString(), environment.encKey);
    const data = bytes.toString(CryptoJS.enc.Utf8);
    return JSON.parse(data);
  }
  static GenerateGUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
      /[xy]/g,
      function (c) {
        const r = (Math.random() * 16) | 0,
          v = c == 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      },
    );
  }
}

/**Handled loading the external library ondemand into our app*/
@Injectable({ providedIn: 'root' })
export class ExternalLibraryService {
  private readonly document = inject(DOCUMENT);

  private _loadedLibraries: Record<string, ReplaySubject<any>> = {};

  /** Inserted by Angular inject() migration for backwards compatibility */
  constructor(...args: unknown[]);

  constructor() {}

  // forkjoin parameters will grow when we are adding any new external library into app
  lazyLoadLibrary(resourceURL: string): Observable<any> {
    return forkJoin([this.loadScript(resourceURL)]);
  }

  private loadScript(url: string): Observable<any> {
    if (this._loadedLibraries[url]) {
      return this._loadedLibraries[url].asObservable();
    }

    this._loadedLibraries[url] = new ReplaySubject();

    const script = this.document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.src = url;
    script.onload = () => {
      this._loadedLibraries[url].next(null);
      this._loadedLibraries[url].complete();
    };

    this.document.body.appendChild(script);
    return this._loadedLibraries[url].asObservable();
  }
}
