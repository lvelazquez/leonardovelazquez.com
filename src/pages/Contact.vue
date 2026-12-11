<template>
  <section id="contact" class="content-section" aria-labelledby="contact-heading">
    <h2 id="contact-heading">Contact</h2>
    <p class="email-text">
      <a href="mailto:leo@leonardovelazquez.com">leo@leonardovelazquez.com</a>
    </p>

    <ul class="banner-social-buttons">
      <li>
        <a href="https://www.linkedin.com/in/leovelazquez" class="btn" rel="noopener">
          <i class="icon-linkedin" aria-hidden="true"></i>
          <span class="network-name">Linked In</span>
        </a>
      </li>
      <li>
        <a href="https://github.com/lvelazquez" class="btn" rel="noopener">
          <i class="icon-github-circled" aria-hidden="true"></i>
          <span class="network-name">Github</span>
        </a>
      </li>
    </ul>
  </section>
</template>

<style lang="scss" scoped>
@use '../styles/media-queries.scss' as media;

#contact {
  color: var(--color-on-surface);
  background-color: var(--color-surface);
  text-shadow: none;
  padding-bottom: calc(var(--space-10) + env(safe-area-inset-bottom));
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  min-height: var(--size-touch);
  max-width: 10rem;
  padding: 10px var(--space-4);
  border: var(--space-hairline) solid var(--color-on-surface);
  color: var(--color-on-surface);
  background-color: transparent;
  font-family: var(--font-display);
  text-transform: uppercase;
  font-weight: var(--weight-medium);
  font-size: var(--text-md);
  line-height: 1.33;
  cursor: pointer;
  transition:
    background-color var(--motion-exit),
    color var(--motion-exit);
}

.btn:hover,
.btn:active {
  color: var(--palette-white);
  background-color: var(--color-accent-strong);
  border-color: var(--color-accent-strong);
  transition-duration: var(--duration-medium-fast);
  transition-timing-function: var(--ease-smooth-out);
}

.email-text {
  margin: 0;
  text-align: center;
  font-family: var(--font-display);
  font-weight: var(--weight-bold);
  font-size: clamp(var(--text-sm), 4.6vw, var(--text-lg));
  overflow-wrap: anywhere;
  a {
    display: inline-block;
    padding-block: var(--space-2);
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
}

/* Phones: two equal buttons side by side, sized for a thumb. */
.banner-social-buttons {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  max-width: 24rem;
  margin: var(--space-6) auto 0;
  .btn {
    width: 100%;
    max-width: none;
    min-height: calc(var(--size-touch) + var(--space-2));
  }
  @media (min-width: media.$bp-ms) {
    display: flex;
    justify-content: center;
    gap: var(--space-5);
    max-width: none;
    .btn {
      width: auto;
      max-width: 10rem;
      min-height: var(--size-touch);
    }
  }
}
</style>
