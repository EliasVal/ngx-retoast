import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToastBase } from './base-toast/base-toast.component';
import {
  provideNoAnimationRetoast,
  ToastNoAnimation,
} from './providers/toast-noanimation.provider';
import { DefaultGlobalConfig, provideRetoast } from './providers/toast.provider';
import { type GlobalConfig } from './retoast-config';
import { RetoastService } from './retoast.service';

@Component({
  selector: 'lib-custom-toast',
  template: `<div>{{ title() }} - {{ message() }}</div>`,
})
class CustomToastComponent extends ToastBase {}

describe('RetoastService config priority', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('gives user config in provideRetoast priority over DefaultGlobalConfig', () => {
    const userConfig: Partial<GlobalConfig> = {
      duration: 1200,
      closeButton: true,
      resumeDuration: 2500,
      progressBar: true,
      progressAnimation: 'increasing',
      enableHtml: true,
      toastClass: 'custom-toast',
      positionClass: 'toast-bottom-left',
      titleClass: 'custom-title',
      messageClass: 'custom-message',
      animationEasing: 'linear',
      animationDuration: 450,
      tapToDismiss: false,
      toastComponent: CustomToastComponent,
      newestOnTop: false,
      maxOpened: 3,
      autoDismiss: true,
      preventDuplicates: true,
      countDuplicates: true,
      resetDurationOnDuplicate: true,
      includeTitleInDuplicateCheck: true,
      iconClasses: {
        success: 'custom-success',
        warning: 'custom-warning',
      },
    };

    TestBed.configureTestingModule({
      providers: [provideRetoast(userConfig)],
    });

    const service = TestBed.inject(RetoastService);

    expect(service.retoastConfig.duration).toBe(1200);
    expect(service.retoastConfig.closeButton).toBe(true);
    expect(service.retoastConfig.resumeDuration).toBe(2500);
    expect(service.retoastConfig.progressBar).toBe(true);
    expect(service.retoastConfig.progressAnimation).toBe('increasing');
    expect(service.retoastConfig.enableHtml).toBe(true);
    expect(service.retoastConfig.toastClass).toBe('custom-toast');
    expect(service.retoastConfig.positionClass).toBe('toast-bottom-left');
    expect(service.retoastConfig.titleClass).toBe('custom-title');
    expect(service.retoastConfig.messageClass).toBe('custom-message');
    expect(service.retoastConfig.animationEasing).toBe('linear');
    expect(service.retoastConfig.animationDuration).toBe(450);
    expect(service.retoastConfig.tapToDismiss).toBe(false);
    expect(service.retoastConfig.toastComponent).toBe(CustomToastComponent);
    expect(service.retoastConfig.newestOnTop).toBe(false);
    expect(service.retoastConfig.maxOpened).toBe(3);
    expect(service.retoastConfig.autoDismiss).toBe(true);
    expect(service.retoastConfig.preventDuplicates).toBe(true);
    expect(service.retoastConfig.countDuplicates).toBe(true);
    expect(service.retoastConfig.resetDurationOnDuplicate).toBe(true);
    expect(service.retoastConfig.includeTitleInDuplicateCheck).toBe(true);

    // Partial iconClasses merges with defaults without leaking icon keys onto root config
    expect(service.retoastConfig.iconClasses).toEqual({
      error: DefaultGlobalConfig.iconClasses.error,
      info: DefaultGlobalConfig.iconClasses.info,
      success: 'custom-success',
      warning: 'custom-warning',
    });
    expect(Object.keys(service.retoastConfig)).not.toContain('success');
    expect(Object.keys(service.retoastConfig)).not.toContain('error');
  });

  it('gives user config in provideNoAnimationRetoast priority over defaults', () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoAnimationRetoast({
          duration: 800,
          positionClass: 'toast-top-center',
          closeButton: true,
          iconClasses: {
            error: 'custom-error',
          },
        }),
      ],
    });

    const service = TestBed.inject(RetoastService);

    expect(service.retoastConfig.duration).toBe(800);
    expect(service.retoastConfig.positionClass).toBe('toast-top-center');
    expect(service.retoastConfig.closeButton).toBe(true);
    expect(service.retoastConfig.toastComponent).toBe(ToastNoAnimation);
    expect(service.retoastConfig.iconClasses).toEqual({
      error: 'custom-error',
      info: DefaultGlobalConfig.iconClasses.info,
      success: DefaultGlobalConfig.iconClasses.success,
      warning: DefaultGlobalConfig.iconClasses.warning,
    });
  });

  it('gives per-toast override config priority over global retoastConfig', () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoAnimationRetoast({
          duration: 5000,
          positionClass: 'toast-bottom-left',
          closeButton: true,
          toastClass: 'global-toast',
          tapToDismiss: false,
          preventDuplicates: true,
          countDuplicates: true,
          includeTitleInDuplicateCheck: false,
          maxOpened: 1,
          autoDismiss: false,
        }),
      ],
    });

    const service = TestBed.inject(RetoastService);

    // IndividualConfig overrides take priority over global config
    const toast = service.success('Hello', 'Title', {
      duration: 0,
      positionClass: 'toast-top-left',
      closeButton: false,
      toastClass: 'override-toast',
      tapToDismiss: true,
    });

    expect(toast.toastPackage.config.duration).toBe(0);
    expect(toast.toastPackage.config.positionClass).toBe('toast-top-left');
    expect(toast.toastPackage.config.closeButton).toBe(false);
    expect(toast.toastPackage.config.toastClass).toBe('override-toast');
    expect(toast.toastPackage.config.tapToDismiss).toBe(true);

    // Per-toast GlobalConfig overrides take priority over global preventDuplicates & maxOpened
    const globalOverride: Partial<GlobalConfig> = {
      duration: 0,
      preventDuplicates: false,
      maxOpened: 0,
    };
    const first = service.show('Same message', 'Same title', globalOverride, 'toast-info');
    const second = service.show('Same message', 'Same title', globalOverride, 'toast-info');

    expect(second.toastId).not.toBe(first.toastId);
    expect(second.toastRef.state()).toBe('active');
    expect(service.toasts().length).toBe(3);

    service.clearAll();
  });

  it('uses overridden iconClasses from per-toast config in typed helper methods', () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoAnimationRetoast({
          duration: 0,
          iconClasses: {
            success: 'global-success',
            error: 'global-error',
            info: 'global-info',
            warning: 'global-warning',
          },
        }),
      ],
    });

    const service = TestBed.inject(RetoastService);

    const successToast = service.success('msg', 'title', {
      iconClasses: { success: 'override-success' },
    } as Partial<GlobalConfig>);
    const errorToast = service.error('msg', 'title', {
      iconClasses: { error: 'override-error' },
    } as Partial<GlobalConfig>);
    const infoToast = service.info('msg', 'title', {
      iconClasses: { info: 'override-info' },
    } as Partial<GlobalConfig>);
    const warningToast = service.warning('msg', 'title', {
      iconClasses: { warning: 'override-warning' },
    } as Partial<GlobalConfig>);

    expect(successToast.toastPackage.toastType).toBe('override-success');
    expect(errorToast.toastPackage.toastType).toBe('override-error');
    expect(infoToast.toastPackage.toastType).toBe('override-info');
    expect(warningToast.toastPackage.toastType).toBe('override-warning');

    service.clearAll();
  });

  it('gives per-toast duplicate and maxOpened/autoDismiss overrides priority over defaults', () => {
    TestBed.configureTestingModule({
      providers: [
        provideNoAnimationRetoast({
          duration: 5000,
          preventDuplicates: false,
          countDuplicates: false,
          resetDurationOnDuplicate: false,
          includeTitleInDuplicateCheck: false,
          maxOpened: 0,
          autoDismiss: false,
        }),
      ],
    });

    const service = TestBed.inject(RetoastService);

    const first = service.success('Shared message', 'Title A');
    // Override includeTitleInDuplicateCheck: true so different title is NOT treated as duplicate
    const second = service.success('Shared message', 'Title B', {
      preventDuplicates: true,
      includeTitleInDuplicateCheck: true,
    } as Partial<GlobalConfig>);
    expect(second.toastId).not.toBe(first.toastId);

    // Override preventDuplicates + countDuplicates + resetDurationOnDuplicate for matching toast
    const duplicate = service.success('Shared message', 'Title A', {
      preventDuplicates: true,
      countDuplicates: true,
      resetDurationOnDuplicate: true,
      includeTitleInDuplicateCheck: true,
    } as Partial<GlobalConfig>);
    expect(duplicate.toastId).toBe(first.toastId);
    expect(first.toastRef.duplicateCount()).toBe(1);
    expect(first.toastRef.durationReset()).toBe(1);

    // Override maxOpened + autoDismiss so oldest toast is dismissed when limit is reached
    service.success('Third message', 'Title C', {
      maxOpened: 2,
      autoDismiss: true,
    } as Partial<GlobalConfig>);
    expect(first.toastRef.manualClosed()).toBe(true);

    service.clearAll();
  });
});
