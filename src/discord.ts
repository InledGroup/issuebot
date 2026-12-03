const DISCORD_API = "https://discord.com/api/v10";

/**
 * Edits the original deferred interaction response via webhook.
 * Discord interaction webhooks do not require the bot token.
 */
export async function editOriginalInteractionResponse(
  applicationId: string,
  interactionToken: string,
  body: Record<string, unknown>
): Promise<Response> {
  const res = await fetch(
    `${DISCORD_API}/webhooks/${applicationId}/${interactionToken}/messages/@original`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    console.error(`Edit original interaction failed: ${res.status} ${errText}`);
  }

  return res;
}

/**
 * Builds standard interactive control buttons for Discord (all in English)
 */
export function buildControlActionRows() {
  return [
    {
      type: 1, // ActionRow
      components: [
        { type: 2, style: 1, label: "🚀 Pulsar (All)", custom_id: "filter:pulsar:all" },
        { type: 2, style: 2, label: "🐛 Errors", custom_id: "filter:pulsar:Error" },
        { type: 2, style: 2, label: "💡 Ideas", custom_id: "filter:pulsar:Idea" },
        { type: 2, style: 2, label: "🤝 Help Tasks", custom_id: "filter:pulsar:Ayuda" },
        { type: 2, style: 1, label: "🏢 InledGroup", custom_id: "filter:inled:all" },
      ],
    },
    {
      type: 1, // ActionRow
      components: [
        { type: 2, style: 3, label: "➕ New Issue", custom_id: "action:open_create_modal" },
        { type: 2, style: 1, label: "💬 Comment", custom_id: "action:open_comment_modal" },
        { type: 2, style: 4, label: "🔒 Close Issue", custom_id: "action:open_close_modal" },
        { type: 2, style: 2, label: "❓ Help & Guide", custom_id: "action:show_help" },
      ],
    },
  ];
}

/**
 * Modal Dialog: Create New Issue (all in English)
 */
export function getCreateIssueModal() {
  return {
    type: 9, // MODAL
    data: {
      title: "Create New Issue on GitHub",
      custom_id: "modal_submit_create",
      components: [
        {
          type: 1,
          components: [
            {
              type: 4, // TextInput
              custom_id: "org",
              label: "Organization (pulsar or inled)",
              style: 1, // Short
              value: "pulsar",
              required: true,
            },
          ],
        },
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "type",
              label: "Issue Type (error or idea)",
              style: 1,
              value: "error",
              required: true,
            },
          ],
        },
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "title",
              label: "Issue Title",
              style: 1,
              placeholder: "e.g. Calamares installer fails on btrfs partition",
              required: true,
            },
          ],
        },
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "details",
              label: "Description / Steps to Reproduce",
              style: 2, // Paragraph
              placeholder: "Describe the error or suggestion in detail...",
              required: false,
            },
          ],
        },
      ],
    },
  };
}

/**
 * Modal Dialog: Comment on an Issue (all in English)
 */
export function getCommentModal() {
  return {
    type: 9,
    data: {
      title: "Add Comment to GitHub Issue",
      custom_id: "modal_submit_comment",
      components: [
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "number",
              label: "Issue Number (#)",
              style: 1,
              placeholder: "e.g. 223",
              required: true,
            },
          ],
        },
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "comment",
              label: "Your Comment",
              style: 2,
              placeholder: "Write your comment, feedback, or update...",
              required: true,
            },
          ],
        },
      ],
    },
  };
}

/**
 * Modal Dialog: Close an Issue (all in English)
 */
export function getCloseModal() {
  return {
    type: 9,
    data: {
      title: "Close GitHub Issue",
      custom_id: "modal_submit_close",
      components: [
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "number",
              label: "Issue Number (#)",
              style: 1,
              placeholder: "e.g. 223",
              required: true,
            },
          ],
        },
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "reason",
              label: "Reason for Closing (optional)",
              style: 1,
              placeholder: "e.g. Resolved in Pear OS 1.0.4 build",
              required: false,
            },
          ],
        },
      ],
    },
  };
}
