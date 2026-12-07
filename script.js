/* ============================================================
   GIBSON CENTRO AUTOMOTIVO — script.js
   Autor: Desenvolvimento Web Sênior
   Abordagem: Vanilla JS, modular, sem dependências externas
   Módulos:
     1. Menu mobile (hamburger)
     2. Header com sombra ao rolar
     3. Scroll suave em links âncora
     4. Modal de Política de Privacidade (com acessibilidade)
     5. Máscara e validação do formulário
     6. Envio do formulário via WhatsApp
     7. Ano automático no footer
     8. Animação "reveal" ao scroll (IntersectionObserver)
   ============================================================ */

(function () {
  'use strict';

  /* ============================================================
     CONFIGURAÇÕES GLOBAIS
     Altere aqui sem mexer no resto do código
     ============================================================ */
  const CONFIG = {
    whatsappNumber: '555136460191', // formato internacional, sem + e sem espaços
    empresaNome: 'Gibson Centro Automotivo',
    headerScrollThreshold: 40,       // px rolados para ativar sombra
  };

  /* ============================================================
     UTILITÁRIOS
     ============================================================ */
  const $  = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));

  /**
   * Debounce — evita disparar função em cada pixel de scroll
   */
  function debounce(fn, delay = 150) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /* ============================================================
     MÓDULO 1 — MENU MOBILE (HAMBURGER)
     ============================================================ */
  function initMobileMenu() {
    const hamburger = $('#hamburger');
    const nav = $('#nav');
    if (!hamburger || !nav) return;

    const toggleMenu = (forceClose = false) => {
      const isOpen = forceClose ? false : !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    };

    hamburger.addEventListener('click', () => toggleMenu());

    // Fecha ao clicar em qualquer link do menu
    $$('.nav__link', nav).forEach((link) => {
      link.addEventListener('click', () => toggleMenu(true));
    });

    // Fecha ao clicar fora do menu (mobile)
    document.addEventListener('click', (e) => {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        toggleMenu(true);
      }
    });

    // Fecha ao pressionar ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        toggleMenu(true);
        hamburger.focus();
      }
    });

    // Se a tela for redimensionada para desktop, limpa estado
    window.addEventListener('resize', debounce(() => {
      if (window.innerWidth > 768 && nav.classList.contains('is-open')) {
        toggleMenu(true);
      }
    }, 200));
  }

  /* ============================================================
     MÓDULO 2 — HEADER COM SOMBRA AO ROLAR
     ============================================================ */
  function initHeaderScroll() {
    const header = $('#header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > CONFIG.headerScrollThreshold) {
        header.classList.add('header--scrolled');
      } else {
        header.classList.remove('header--scrolled');
      }
    };

    window.addEventListener('scroll', debounce(onScroll, 30), { passive: true });
    onScroll(); // estado inicial
  }

  /* ============================================================
     MÓDULO 3 — SCROLL SUAVE EM LINKS ÂNCORA
     (fallback para navegadores sem scroll-behavior: smooth)
     ============================================================ */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;

        const target = document.getElementById(href.slice(1));
        if (!target) return;

        // Ignora se é o link de abrir modal (deixamos o modal cuidar)
        if (link.hasAttribute('data-open-privacy')) return;

        e.preventDefault();

        const headerOffset = 80;
        const targetTop =
          target.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
          top: targetTop,
          behavior: 'smooth',
        });

        // Foco para acessibilidade
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  /* ============================================================
     MÓDULO 4 — MODAL DE POLÍTICA DE PRIVACIDADE
     Acessível: foco preso, ESC fecha, retorna foco ao botão de origem
     ============================================================ */
  function initPrivacyModal() {
    const modal = $('#privacyModal');
    if (!modal) return;

    const openers = $$('[data-open-privacy]');
    const closers = $$('[data-close-privacy]', modal);
    let lastFocused = null;

    const getFocusable = () =>
      $$(
        'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])',
        modal
      ).filter((el) => el.offsetParent !== null);

    const openModal = (e) => {
      if (e) e.preventDefault();
      lastFocused = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');

      // Foco no primeiro elemento focável após animação
      setTimeout(() => {
        const focusable = getFocusable();
        if (focusable.length) focusable[0].focus();
      }, 100);
    };

    const closeModal = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    // Abridores (links e botões com data-open-privacy)
    openers.forEach((btn) => btn.addEventListener('click', openModal));

    // Fechadores (botão X, overlay, botão "Entendi")
    closers.forEach((btn) => btn.addEventListener('click', closeModal));

    // ESC fecha
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeModal();
      }
    });

    // Trap focus — mantém o foco dentro do modal enquanto aberto
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !modal.classList.contains('is-open')) return;

      const focusable = getFocusable();
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ============================================================
     MÓDULO 5 — MÁSCARA E VALIDAÇÃO DO FORMULÁRIO
     ============================================================ */

  /**
   * Aplica máscara de telefone brasileiro dinamicamente:
   * (51) 3646-0191   → fixo
   * (51) 9 9999-9999 → celular
   */
  function maskPhone(value) {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length === 0) return '';
    if (digits.length <= 2)  return `(${digits}`;
    if (digits.length <= 6)  return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10)
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 3)} ${digits.slice(3, 7)}-${digits.slice(7)}`;
  }

  /**
   * Valida e-mail básico (não usado no form atual, mas disponível)
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function initFormMask() {
    const telInput = $('#telefone');
    if (!telInput) return;

    telInput.addEventListener('input', (e) => {
      const cursorPos = e.target.selectionStart;
      const beforeLen = e.target.value.length;
      e.target.value = maskPhone(e.target.value);
      const afterLen = e.target.value.length;
      // Ajuste básico de cursor (mantém no fim na maioria dos casos)
      if (cursorPos !== beforeLen) {
        e.target.setSelectionRange(afterLen, afterLen);
      }
      e.target.classList.remove('is-invalid');
    });
  }

  function validateForm() {
    const nome     = $('#nome');
    const telefone = $('#telefone');
    const mensagem = $('#mensagem');
    const erros = [];

    // Limpa estados
    [nome, telefone, mensagem].forEach((el) => el && el.classList.remove('is-invalid'));

    if (!nome.value.trim() || nome.value.trim().length < 2) {
      nome.classList.add('is-invalid');
      erros.push('Informe seu nome completo.');
    }

    const telDigits = telefone.value.replace(/\D/g, '');
    if (telDigits.length < 10) {
      telefone.classList.add('is-invalid');
      erros.push('Informe um telefone válido com DDD.');
    }

    if (!mensagem.value.trim() || mensagem.value.trim().length < 5) {
      mensagem.classList.add('is-invalid');
      erros.push('Descreva o que você precisa (mínimo 5 caracteres).');
    }

    return erros;
  }

  /* ============================================================
     MÓDULO 6 — ENVIO DO FORMULÁRIO VIA WHATSAPP
     Sem backend: monta mensagem formatada e abre o WhatsApp.
     Estratégia robusta, sem custo de servidor/SMTP.
     ============================================================ */
  function initContactForm() {
    const form = $('#contactForm');
    const feedback = $('#formFeedback');
    if (!form || !feedback) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      feedback.className = 'form__feedback';
      feedback.textContent = '';

      const erros = validateForm();
      if (erros.length) {
        feedback.classList.add('is-error');
        feedback.textContent = erros[0];
        // Foca o primeiro campo com erro
        const invalido = $('.is-invalid', form);
        if (invalido) invalido.focus();
        return;
      }

      const nome     = $('#nome').value.trim();
      const telefone = $('#telefone').value.trim();
      const veiculo  = $('#veiculo').value.trim() || 'Não informado';
      const mensagem = $('#mensagem').value.trim();

      const texto = [
        `*Novo contato pelo site*`,
        ``,
        `*Nome:* ${nome}`,
        `*Telefone:* ${telefone}`,
        `*Veículo:* ${veiculo}`,
        ``,
        `*Mensagem:*`,
        mensagem,
        ``,
        `_Enviado via ${CONFIG.empresaNome}_`,
      ].join('\n');

      const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(texto)}`;

      feedback.classList.add('is-success');
      feedback.textContent =
        'Tudo certo! Abrindo o WhatsApp para você concluir o envio...';

      // Abre em nova aba após breve delay (para o usuário ver o feedback)
      setTimeout(() => {
        window.open(url, '_blank', 'noopener');
        form.reset();
        setTimeout(() => {
          feedback.className = 'form__feedback';
          feedback.textContent = '';
        }, 4000);
      }, 500);
    });
  }

  /* ============================================================
     MÓDULO 7 — ANO AUTOMÁTICO NO FOOTER
     ============================================================ */
  function initFooterYear() {
    const el = $('#anoAtual');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ============================================================
     MÓDULO 8 — ANIMAÇÃO REVEAL AO SCROLL
     IntersectionObserver: performance nativa, sem libs
     ============================================================ */
  function initRevealOnScroll() {
    // Marca elementos que devem ser animados
    const selectors = [
      '.section__header',
      '.card--product',
      '.feature',
      '.sobre__text',
      '.sobre__card',
      '.info-card',
      '.contato__form',
    ];

    const elements = $$(selectors.join(','));
    if (!elements.length) return;

    elements.forEach((el) => el.classList.add('reveal'));

    // Se o navegador não suportar, mostra tudo
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ============================================================
     BOOTSTRAP — Inicialização
     Roda em DOMContentLoaded para garantir que tudo está pronto
     ============================================================ */
  function init() {
    initMobileMenu();
    initHeaderScroll();
    initSmoothScroll();
    initPrivacyModal();
    initFormMask();
    initContactForm();
    initFooterYear();
    initRevealOnScroll();

    // Log discreto (remova em produção se quiser)
    console.log(
      `%c${CONFIG.empresaNome}%c — site carregado com sucesso ✅`,
      'background:#d92027;color:#fff;padding:4px 8px;border-radius:4px;font-weight:bold',
      'color:#0a2540;font-weight:600'
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
