/* Modal Management */

const modal = {
  create: (options = {}) => {
    const {
      id = 'modal-' + Date.now(),
      title = 'Modal',
      body = '',
      footer = null,
      onConfirm = null,
      onCancel = null,
      confirmText = 'Confirm',
      cancelText = 'Cancel'
    } = options;

    const overlay = dom.create('div', { class: 'modal-overlay', id: id + '-overlay' });
    const modal = dom.create('div', { class: 'modal' });

    // Header
    const header = dom.create('div', { class: 'modal-header' });
    const titleEl = dom.create('h2', { class: 'modal-title', text: title });
    const closeBtn = dom.create('button', {
      class: 'modal-close',
      text: '✕'
    });

    dom.on(closeBtn, 'click', () => {
      modal.instance.close();
      if (onCancel) onCancel();
    });

    dom.append(header, [titleEl, closeBtn]);

    // Body
    const bodyEl = dom.create('div', { class: 'modal-body' });
    if (typeof body === 'string') {
      bodyEl.innerHTML = body;
    } else {
      dom.append(bodyEl, body);
    }

    // Footer
    const footerEl = dom.create('div', { class: 'modal-footer' });
    if (footer) {
      if (typeof footer === 'string') {
        footerEl.innerHTML = footer;
      } else {
        dom.append(footerEl, footer);
      }
    } else {
      const cancelBtn = dom.create('button', { class: 'button button-secondary', text: cancelText });
      const confirmBtn = dom.create('button', { class: 'button button-primary', text: confirmText });

      dom.on(cancelBtn, 'click', () => {
        modal.instance.close();
        if (onCancel) onCancel();
      });

      dom.on(confirmBtn, 'click', () => {
        if (onConfirm) onConfirm();
        modal.instance.close();
      });

      dom.append(footerEl, [cancelBtn, confirmBtn]);
    }

    // Assemble
    dom.append(modal, [header, bodyEl, footerEl]);
    dom.append(overlay, modal);

    // Instance methods
    const instance = {
      id,
      element: overlay,
      open: () => {
        document.body.appendChild(overlay);
        setTimeout(() => dom.addClass(overlay, 'active'), 10);
      },
      close: () => {
        dom.removeClass(overlay, 'active');
        setTimeout(() => dom.remove(overlay), 300);
      },
      setBody: (newBody) => {
        dom.empty(bodyEl);
        if (typeof newBody === 'string') {
          bodyEl.innerHTML = newBody;
        } else {
          dom.append(bodyEl, newBody);
        }
      }
    };

    modal.instance = instance;

    // Close on overlay click
    let isOverlayClick = false;

    dom.on(overlay, 'mousedown', (e) => {
      isOverlayClick = e.target === overlay;
    });

    dom.on(overlay, 'click', (e) => {
      if (isOverlayClick && e.target === overlay) {
        instance.close();
        if (onCancel) onCancel();
      }
      isOverlayClick = false; // Reset
    });

    return instance;
  },

  confirm: (message, onConfirm, onCancel = null) => {
    return modal.create({
      title: 'Confirmation',
      body: `<p>${message}</p>`,
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      onConfirm,
      onCancel
    }).open();
  },

  alert: (message, title = 'Alert') => {
    return modal.create({
      title,
      body: `<p>${message}</p>`,
      footer: '<button class="button button-primary" onclick="this.closest(\'.modal-overlay\').style.display=\'none\';this.closest(\'.modal-overlay\').remove()">OK</button>'
    }).open();
  }
};

/* Alert/Notification System */

const notification = {
  create: (options = {}) => {
    const {
      type = 'info',
      title = '',
      message = 'Notification',
      duration = 5000,
      dismissible = true
    } = options;

    const alertContainer = dom.query('.alert-container') || (() => {
      const container = dom.create('div', { class: 'alert-container' });
      document.body.appendChild(container);
      return container;
    })();

    const alert = dom.create('div', { class: `alert alert-${type}` });

    // Icon
    const icons = {
      success: '✓',
      warning: '⚠',
      danger: '✕',
      info: 'ⓘ'
    };

    const iconEl = dom.create('div', { class: 'alert-icon', text: icons[type] || '●' });

    // Content
    const contentEl = dom.create('div', { class: 'alert-content' });
    if (title) {
      const titleEl = dom.create('strong', { text: title });
      contentEl.appendChild(titleEl);
    }
    const messageEl = dom.create('div', { class: 'alert-message', text: message });
    dom.append(contentEl, messageEl);

    // Close button
    let closeBtn;
    if (dismissible) {
      closeBtn = dom.create('button', { class: 'alert-close', text: '✕' });
      dom.on(closeBtn, 'click', () => removeAlert());
    }

    dom.append(alert, [iconEl, contentEl]);
    if (closeBtn) alert.appendChild(closeBtn);
    alertContainer.appendChild(alert);

    const removeAlert = () => {
      dom.removeClass(alert, 'fade-in');
      setTimeout(() => dom.remove(alert), 300);
    };

    dom.addClass(alert, 'fade-in');

    if (duration > 0) {
      setTimeout(removeAlert, duration);
    }

    return {
      element: alert,
      close: removeAlert
    };
  },

  success: (message, title = 'Success', duration = 5000) => {
    return notification.create({ type: 'success', title, message, duration });
  },

  error: (message, title = 'Error', duration = 5000) => {
    return notification.create({ type: 'danger', title, message, duration });
  },

  warning: (message, title = 'Warning', duration = 5000) => {
    return notification.create({ type: 'warning', title, message, duration });
  },

  info: (message, title = 'Info', duration = 5000) => {
    return notification.create({ type: 'info', title, message, duration });
  }
};

/* Form Helper */

const form = {
  validate: (formElement) => {
    const errors = {};
    const inputs = formElement.querySelectorAll('[required]');

    inputs.forEach(input => {
      const value = input.value.trim();
      const name = input.name || input.id;

      if (!value) {
        errors[name] = 'This field is required';
        dom.addClass(input, 'error');
      } else if (input.type === 'email' && !validate.email(value)) {
        errors[name] = 'Invalid email format';
        dom.addClass(input, 'error');
      } else if (input.type === 'password' && !validate.password(value)) {
        errors[name] = 'Password must be at least 6 characters';
        dom.addClass(input, 'error');
      } else {
        dom.removeClass(input, 'error');
      }
    });

    return Object.keys(errors).length === 0 ? null : errors;
  },

  getValues: (formElement) => {
    const values = {};
    const inputs = formElement.querySelectorAll('input, textarea, select');

    inputs.forEach(input => {
      if (input.name) {
        if (input.type === 'checkbox') {
          values[input.name] = input.checked;
        } else if (input.type === 'radio') {
          if (input.checked) values[input.name] = input.value;
        } else {
          values[input.name] = input.value;
        }
      }
    });

    return values;
  },

  setValues: (formElement, values) => {
    Object.keys(values).forEach(key => {
      const input = formElement.querySelector(`[name="${key}"]`);
      if (input) {
        if (input.type === 'checkbox') {
          input.checked = values[key];
        } else if (input.type === 'radio') {
          const radio = formElement.querySelector(`[name="${key}"][value="${values[key]}"]`);
          if (radio) radio.checked = true;
        } else {
          input.value = values[key];
        }
      }
    });
  },

  reset: (formElement) => {
    formElement.reset();
    formElement.querySelectorAll('input, textarea, select').forEach(input => {
      dom.removeClass(input, 'error');
    });
  },

  clearErrors: (formElement) => {
    formElement.querySelectorAll('input, textarea, select').forEach(input => {
      dom.removeClass(input, 'error');
      const errorMsg = input.parentElement.querySelector('.form-error');
      if (errorMsg) dom.remove(errorMsg);
    });
  },

  showErrors: (formElement, errors) => {
    form.clearErrors(formElement);
    Object.keys(errors).forEach(key => {
      const input = formElement.querySelector(`[name="${key}"]`);
      if (input) {
        dom.addClass(input, 'error');
        const errorMsg = dom.create('span', {
          class: 'form-error',
          text: errors[key]
        });
        input.parentElement.appendChild(errorMsg);
      }
    });
  }
};

console.log('Modals and notifications loaded');
