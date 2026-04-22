document.addEventListener('DOMContentLoaded', () => {
  const updateScrollState = () => {
    document.body.classList.toggle('is-scrolled', window.scrollY > 30);
  };
  updateScrollState();
  window.addEventListener('scroll', updateScrollState, { passive: true });

  const glossaryRoot = document.querySelector('[data-glossary-library]');
  if (glossaryRoot) {
    const cards = Array.from(glossaryRoot.querySelectorAll('.glossary-card'));
    const letterButtons = Array.from(glossaryRoot.querySelectorAll('.letter-pill[data-letter]'));
    const searchInput = glossaryRoot.querySelector('[data-glossary-search]');
    const seeMoreButton = glossaryRoot.querySelector('[data-glossary-see-more]');
    const emptyMessage = glossaryRoot.querySelector('[data-glossary-empty]');
    const clearButton = glossaryRoot.querySelector('[data-glossary-clear]');

    const VISIBLE_LIMIT = 12;
    let activeLetter = 'ALL';
    let expanded = false;
    const animateRevealedCards = (cardsToAnimate) => {
      cardsToAnimate.forEach((card, index) => {
        const delay = index * 45;
        window.setTimeout(() => {
          card.classList.add('is-reveal-enter');
          window.requestAnimationFrame(() => {
            card.classList.add('is-reveal-visible');
          });
        }, delay);
        window.setTimeout(() => {
          card.classList.remove('is-reveal-enter', 'is-reveal-visible');
        }, 520 + delay);
      });
    };
    const setActiveLetterButton = (value) => {
      letterButtons.forEach((btn) => {
        const isActive = (btn.getAttribute('data-letter') || '').toUpperCase() === value;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    };

    const applyFilters = ({ animateReveal = false } = {}) => {
      const query = (searchInput?.value || '').trim().toLowerCase();
      const filteringActive = activeLetter !== 'ALL' || query !== '';
      const matchingCards = [];

      cards.forEach((card) => {
        const cardLetter = (card.getAttribute('data-letter') || '').toUpperCase();
        const cardSearch = (card.getAttribute('data-search') || '').toLowerCase();
        const letterMatch = activeLetter === 'ALL' ? true : cardLetter === activeLetter;
        const queryMatch = query === '' || cardSearch.includes(query);
        const matches = letterMatch && queryMatch;
        card.classList.toggle('is-filter-hidden', !matches);
        card.classList.remove('is-collapsed');
        if (matches) {
          matchingCards.push(card);
        }
      });
      if (filteringActive && !expanded && matchingCards.length > VISIBLE_LIMIT) {
        matchingCards.slice(VISIBLE_LIMIT).forEach((card) => {
          card.classList.add('is-collapsed');
        });
      }
      if (animateReveal && filteringActive && matchingCards.length > VISIBLE_LIMIT) {
        animateRevealedCards(matchingCards.slice(VISIBLE_LIMIT));
      }

      if (seeMoreButton) {
        seeMoreButton.hidden = !filteringActive || expanded || matchingCards.length <= VISIBLE_LIMIT;
      }

      if (emptyMessage) {
        emptyMessage.hidden = !filteringActive || matchingCards.length !== 0;
      }

      if (clearButton) {
        clearButton.hidden = !filteringActive;
      }
    };

    letterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        activeLetter = (button.getAttribute('data-letter') || 'ALL').toUpperCase();
        expanded = false;
        setActiveLetterButton(activeLetter);
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        expanded = false;
        applyFilters();
      });
    }

    if (seeMoreButton) {
      seeMoreButton.addEventListener('click', () => {
        const cardsToReveal = cards.filter((card) => card.classList.contains('is-collapsed'));
        if (cardsToReveal.length === 0) {
          return;
        }
        expanded = true;
        applyFilters({ animateReveal: true });
      });
    }
    if (clearButton) {
      clearButton.addEventListener('click', () => {
        activeLetter = 'ALL';
        expanded = false;
        if (searchInput) {
          searchInput.value = '';
        }
        setActiveLetterButton(activeLetter);
        applyFilters();
      });
    }

    setActiveLetterButton(activeLetter);

    applyFilters();
  }

  const newsArchiveRoot = document.querySelector('[data-news-archive]');
  if (newsArchiveRoot) {
    const newsCards = Array.from(newsArchiveRoot.querySelectorAll('[data-news-card]'));
    const newsSeeMoreButton = newsArchiveRoot.querySelector('[data-news-see-more]');
    const NEWS_VISIBLE_LIMIT = 12;
    let newsExpanded = false;
    let hideNewsSeeMoreAtBottom = false;
    let newsSeeMoreDismissed = false;
    const isNearPageBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20;
    const maybeHideNewsSeeMoreAtBottom = () => {
      if (!newsSeeMoreButton || !hideNewsSeeMoreAtBottom || newsSeeMoreButton.hidden) {
        return;
      }
      if (isNearPageBottom()) {
        newsSeeMoreButton.hidden = true;
        hideNewsSeeMoreAtBottom = false;
        newsSeeMoreDismissed = true;
      }
    };
    const animateRevealedNewsCards = (cardsToAnimate) => {
      cardsToAnimate.forEach((card, index) => {
        const delay = index * 45;
        window.setTimeout(() => {
          card.classList.add('is-reveal-enter');
          window.requestAnimationFrame(() => {
            card.classList.add('is-reveal-visible');
          });
        }, delay);
        window.setTimeout(() => {
          card.classList.remove('is-reveal-enter', 'is-reveal-visible');
        }, 520 + delay);
      });
    };

    const applyNewsVisibility = ({ animateReveal = false } = {}) => {
      newsCards.forEach((card) => {
        card.classList.remove('is-collapsed');
      });

      if (!newsExpanded && newsCards.length > NEWS_VISIBLE_LIMIT) {
        newsCards.slice(NEWS_VISIBLE_LIMIT).forEach((card) => {
          card.classList.add('is-collapsed');
        });
      }

      if (animateReveal && newsCards.length > NEWS_VISIBLE_LIMIT) {
        animateRevealedNewsCards(newsCards.slice(NEWS_VISIBLE_LIMIT));
      }

      if (newsSeeMoreButton) {
        newsSeeMoreButton.hidden = newsCards.length === 0 || newsSeeMoreDismissed;
      }

      maybeHideNewsSeeMoreAtBottom();
    };

    if (newsSeeMoreButton) {
      newsSeeMoreButton.addEventListener('click', () => {
        const cardsToReveal = newsCards.filter((card) => card.classList.contains('is-collapsed'));
        newsExpanded = true;
        hideNewsSeeMoreAtBottom = true;
        applyNewsVisibility({ animateReveal: cardsToReveal.length > 0 });
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior: 'smooth',
        });
        window.setTimeout(maybeHideNewsSeeMoreAtBottom, 520);
      });
      window.addEventListener('scroll', maybeHideNewsSeeMoreAtBottom, { passive: true });
      window.addEventListener('resize', maybeHideNewsSeeMoreAtBottom);
    }

    applyNewsVisibility();
  }
  const cards = document.querySelectorAll('.card');
  cards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-2px)';
      card.style.transition = 'transform 140ms ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
    });
  });
});
