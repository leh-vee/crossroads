<script>
  import { isModalOpen } from '$lib/store.js';
  import aboutUsMarkdown from '$lib/content/aboutUs.md?raw';
  import markdownit from 'markdown-it';
  import DonationForm from '$lib/DonationForm.svelte';

  const md = markdownit();

  const renderLinkOpen = md.renderer.rules.link_open ??
    ((tokens, idx, options, env, self) => self.renderToken(tokens, idx, options));

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const token = tokens[idx];
    const href = token.attrGet('href') ?? '';

    if (/^https?:\/\//i.test(href)) {
      token.attrSet('target', '_blank');
      token.attrSet('rel', 'noopener noreferrer');
    }

    return renderLinkOpen(tokens, idx, options, env, self);
  };

  const aboutUsParagraphs = aboutUsMarkdown.trim().split(/\r?\n\s*\r?\n/);
</script>

<div id="modal">
  <button id="close-btn" onclick={() => $isModalOpen = false} 
    aria-label="Close modal">&times;</button>
  <h1>Crossroads</h1>
  <div id='about-us'>
    {#each aboutUsParagraphs as paragraph}
      {@html md.render(paragraph)}
    {/each}
  </div>
  <DonationForm />
</div>

<style>
  #modal {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 3;
    background-color: rgba(255, 255, 255, 0);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    overflow-y: auto;
  }

  h1 {
    text-align: center;
    width: 100%;
    margin: 5dvw 0 0 0;
    padding: 0px;
    font-family: "Bitcount Prop Single", system-ui;
    color: gold;
    font-weight: 300;
    font-size: 15dvw;
  }

  #close-btn {
    position: absolute;
    top: 2.5dvw;
    right: 2.5dvw;
    background: none;
    border: none;
    cursor: pointer;
    color: white;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-size: larger;
    transition: background-color 0.2s;
  }

  #about-us {
    padding: 0 10dvw;
    font-family: Helvetica, sans-serif;
    font-size: 1.2rem;
    color: ghostwhite;  
    line-height: 1.5;
  }

  #about-us :global(a) {
    color: gold;
  }

</style>