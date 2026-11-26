(() => {
  "use strict";

  const cards = document.querySelectorAll(".step-card");
  const revealElements = document.querySelectorAll(".reveal");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  const modal = document.getElementById("accessModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const modalTitle = document.getElementById("modalTitle");
  const modalSubtitle = document.getElementById("modalSubtitle");
  const accessForm = document.getElementById("accessForm");
  const workEmailInput = document.getElementById("workEmail");
  const modalFeedback = document.getElementById("modalFeedback");
  const modalTriggers = document.querySelectorAll("[data-open-modal]");

  // 1. Staggered reveal on load / scroll
  const showAllReveals = () => {
    revealElements.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index * 75, 300)}ms`;
      el.classList.add("is-visible");
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Array.from(revealElements).indexOf(entry.target);
            entry.target.style.transitionDelay = `${Math.max(0, idx) * 70}ms`;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => observer.observe(el));
    // Guarantee above-the-fold elements settle cleanly even if observer is delayed
    window.requestAnimationFrame(() => {
      revealElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add("is-visible");
        }
      });
    });
  } else {
    showAllReveals();
  }

  // 2. Cursor-tracking radial spotlight & active step selection on cards
  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
    });

    const toggleActive = () => {
      cards.forEach((item) => item.classList.remove("is-active"));
      card.classList.add("is-active");
    };

    card.addEventListener("click", toggleActive);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleActive();
      }
    });
  });

  // 3. Mobile menu toggle
  if (mobileMenuBtn && mobileMenu) {
    const closeMobileMenu = () => {
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
    };

    mobileMenuBtn.addEventListener("click", () => {
      const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      mobileMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
      mobileMenu.hidden = isExpanded;
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  // 4. Accessible workspace modal
  if (modal && closeModalBtn && accessForm && workEmailInput && modalFeedback) {
    const openModal = (mode) => {
      if (mode === "demo") {
        modalTitle.textContent = "Sign in to ArcMail";
        modalSubtitle.textContent = "Enter your workspace email to receive a one-time magic sign-in link.";
      } else {
        modalTitle.textContent = "Start automating with precision";
        modalSubtitle.textContent = "Enter your work email to create your ArcMail campaign workspace.";
      }

      modalFeedback.textContent = "";
      modalFeedback.classList.remove("is-error");
      accessForm.reset();
      modal.hidden = false;

      if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
      }

      window.setTimeout(() => workEmailInput.focus(), 40);
    };

    const closeModal = () => {
      modal.hidden = true;
    };

    modalTriggers.forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.openModal));
    });

    closeModalBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });

    accessForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = workEmailInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        modalFeedback.textContent = "Please enter a valid work email address.";
        modalFeedback.classList.add("is-error");
        workEmailInput.focus();
        return;
      }

      modalFeedback.classList.remove("is-error");
      modalFeedback.textContent = `Workspace link prepared for ${email}.`;
      accessForm.reset();
    });
  }
})();
