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
  padding-bottom: var(--space-10);
}

.btn {
  display: inline-block;
  max-width: 10rem;
  padding: 10px var(--space-4);
  border: var(--space-hairline) solid var(--color-on-surface);
  border-radius: var(--radius-md);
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

.btn:hover {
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
  font-size: var(--text-lg);
  overflow-wrap: anywhere;
  a {
    text-decoration: underline;
  }
}

.banner-social-buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: var(--space-6) auto 0;
  li {
    margin-bottom: var(--space-4);
  }
  @media (min-width: media.$bp-ms) {
    flex-direction: row;
    justify-content: center;
    gap: var(--space-5);
  }
}
</style>
