/**
 * Resolves and renders the user persona that belongs to a chat.
 *
 * SillyTavern records the persona in the chat's metadata line
 * (`chat_metadata.persona`) when the chat is locked to one — either manually or
 * through the "Auto-lock persona" setting. There is no other record of the
 * persona that was used, so a chat without that field simply shows a question
 * mark instead of guessing with the current or default persona.
 *
 * Part of the Character QOLs extension.
 */

/**
 * @typedef {object} ChatPersona
 * @property {string} avatar Persona avatar file name, empty when the chat has none
 * @property {string} name Persona name, falls back to the avatar file name
 * @property {boolean} locked Whether the chat itself recorded this persona
 */

/**
 * @param {ReturnType<import('./st.js').getContext>} context
 * @param {{ persona?: string }|undefined|null} chatMetadata
 * @returns {ChatPersona}
 */
function resolveChatPersona(context, chatMetadata) {
    const storedAvatar = typeof chatMetadata?.persona === 'string' ? chatMetadata.persona : '';
    if (!storedAvatar) {
        return { avatar: '', name: '', locked: false };
    }

    const powerUser = context.powerUserSettings ?? {};
    const name = String(powerUser.personas?.[storedAvatar] ?? '');
    return {
        avatar: storedAvatar,
        name: name || storedAvatar,
        locked: true,
    };
}

/**
 * Tooltip describing the persona of a chat.
 * @param {ChatPersona} persona
 * @returns {string}
 */
function personaTooltip(persona) {
    return persona.locked
        ? `Persona: ${persona.name}`
        : 'No persona locked in this chat';
}

/**
 * Builds the persona avatar element. Chats without a locked persona get a
 * question mark, so they are recognisable at a glance.
 * @param {ReturnType<import('./st.js').getContext>} context
 * @param {ChatPersona} persona
 * @param {{ className?: string, missingClassName?: string }} [options]
 * @returns {HTMLElement}
 */
function createPersonaAvatarElement(context, persona, { className = 'st-cq-persona', missingClassName = '' } = {}) {
    const wrapper = document.createElement('div');
    wrapper.className = className;
    wrapper.title = personaTooltip(persona);

    if (persona.avatar) {
        wrapper.classList.add('avatar');
        const image = document.createElement('img');
        image.src = context.getThumbnailUrl('persona', persona.avatar);
        image.alt = `Persona: ${persona.name}`;
        image.addEventListener('error', () => {
            wrapper.replaceChildren(createPersonaPlaceholder());
        }, { once: true });
        wrapper.append(image);
    } else {
        if (missingClassName) {
            wrapper.classList.add(missingClassName);
        }
        wrapper.append(createPersonaPlaceholder());
    }

    return wrapper;
}

/**
 * Question mark shown for chats without a locked persona.
 * @returns {HTMLElement}
 */
function createPersonaPlaceholder() {
    const question = document.createElement('span');
    question.className = 'st-cq-persona-question';
    question.textContent = '?';
    return question;
}

export { resolveChatPersona, personaTooltip, createPersonaAvatarElement };
