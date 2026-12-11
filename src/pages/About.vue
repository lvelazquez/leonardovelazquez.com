<template>
  <section id="about" class="content-section" aria-labelledby="about-heading">
    <h2 id="about-heading">About me</h2>
    <div class="content-wrapper">
      <p>
        I'm a UX engineer and creative developer in Seattle, with fifteen years of interactive work
        for large brands, agencies and product teams. I started in illustration and animation, and
        that still shapes how I build: not just how things work, but how they feel.
      </p>
      <p>
        My focus is motion design, real-time graphics and browser-based visualization, across React,
        Angular, Vue, Web Components, WebGL and programmatic animation, with accessibility and
        performance treated as part of the brief.
      </p>
      <p class="current">
        Today I'm building
        <a href="https://apeirodom.com" rel="noopener">Apeirodom</a>, a studio for motion, virtual
        reality, motion capture and installation. New work lives there. This site is a reference for
        what came before.
      </p>
    </div>
    <div class="content-wrapper">
      <h3 id="experience-heading">Experience</h3>
      <ul class="experience" aria-labelledby="experience-heading">
        <li v-for="job in experience" :key="job.client">
          <span class="client">{{ job.client }}</span>
          <span class="role">{{ job.role }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
const experience = [
  { client: 'Microsoft', role: 'UI/UX motion engineering' },
  { client: 'Airbnb', role: 'Front-end engineering' },
  { client: 'Macy’s', role: 'Creative front end and team lead' },
  { client: 'mcgarrybowen', role: 'Senior interactive development' },
  { client: 'Volvo', role: 'Interactive campaigns' },
]
</script>

<style lang="scss" scoped>
@use '../styles/media-queries.scss' as media;

.content-wrapper + .content-wrapper {
  margin-top: var(--space-6);
}

/* Phones: the copy sits on a frosted panel so it stays readable over the moving water. */
@media (max-width: calc(media.$bp-ms - 1px)) {
  .content-wrapper {
    padding: var(--space-5) var(--space-4);
    border: var(--space-hairline) solid var(--color-panel-border);
    border-radius: var(--radius-md);
    background: var(--color-panel);
    backdrop-filter: blur(var(--blur-panel));
    text-shadow: none;
    p:last-child {
      margin-bottom: 0;
    }
  }
  .content-wrapper + .content-wrapper {
    margin-top: var(--space-4);
  }
  .experience li:first-child {
    border-top: none;
  }
}

.current a {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

h3 {
  margin-bottom: var(--space-3);
}

.experience li {
  display: flex;
  flex-direction: column;
  padding: var(--space-3) 0;
  border-top: var(--space-hairline) solid var(--color-caption-wash);
  @media (min-width: media.$bp-ms) {
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
  }
}

.client {
  font-weight: var(--weight-bold);
}

.role {
  font-family: var(--font-display);
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
}
</style>
