# Leadloop reference notes

Reviewed 64 distinct product and accessibility sites and 13 related public repositories. The links below record the pages opened for the design and engineering pass. The notes describe decisions for Leadloop. This review covered public pages and repository documentation, with no sign-ins or live product trials.

## What the team should be able to do

1. Spot a new enquiry, see its source and assign it.
2. Review the incoming message, open WhatsApp or prepare a Gmail draft.
3. Change the status in place and schedule one follow-up.
4. Filter by teammate or stage, then export exactly those records.

## Websites

### CRM structure

Keep one enquiry per row with an owner, status and source. Open the name for the conversation and next action.

[attio.com](https://attio.com) · [folk.app](https://folk.app) · [pipedrive.com](https://www.pipedrive.com) · [hubspot.com](https://www.hubspot.com) · [salesforce.com](https://www.salesforce.com)

### Small-team sales

Allow a phone number or an email. Avoid making people create a company before adding a lead.

[zoho.com](https://www.zoho.com/crm) · [close.com](https://www.close.com) · [streak.com](https://www.streak.com) · [nutshell.com](https://www.nutshell.com) · [lessannoyingcrm.com](https://www.lessannoyingcrm.com)

### Campaign context

Keep ad identifiers and campaign labels separate from the person. An owner can filter by source without opening each enquiry.

[copper.com](https://www.copper.com) · [insightly.com](https://www.insightly.com) · [salesflare.com](https://www.salesflare.com) · [kommo.com](https://www.kommo.com) · [freshworks.com](https://www.freshworks.com/crm/sales)

### Follow-up discipline

A single due date feeds the queue. Earliest dates come first. Completion clears the date and leaves the sales status alone.

[breakcold.com](https://www.breakcold.com) · [capsulecrm.com](https://www.capsulecrm.com) · [onepagecrm.com](https://www.onepagecrm.com) · [teamgate.com](https://www.teamgate.com)

### Team inboxes

Keep messages with the assigned record. Expose the original WhatsApp channel from the sheet.

[intercom.com](https://www.intercom.com) · [front.com](https://www.front.com) · [chatwoot.com](https://www.chatwoot.com) · [respond.io](https://respond.io) · [wati.io](https://www.wati.io)

### Messaging and ad intake

Capture a click identifier when one comes through. Keep leads with uncertain origins visible.

[interakt.shop](https://www.interakt.shop) · [manychat.com](https://manychat.com) · [delightchat.io](https://www.delightchat.io) · [trengo.com](https://www.trengo.com) · [gorgias.com](https://www.gorgias.com)

### Sheets and boards

Switch views without copying records. Carry search, owner and status filters across both.

[airtable.com](https://www.airtable.com) · [notion.com](https://www.notion.com) · [monday.com](https://monday.com) · [trello.com](https://trello.com) · [asana.com](https://asana.com)

### Work queues

Give each teammate a one-click view. Keep busywork out of the default screen.

[clickup.com](https://clickup.com) · [linear.app](https://linear.app) · [basecamp.com](https://basecamp.com) · [teamwork.com](https://www.teamwork.com) · [todoist.com](https://www.todoist.com)

### Email and actions

Create editable drafts with the recipient filled in. Keep the final send in Gmail.

[superhuman.com](https://superhuman.com) · [missiveapp.com](https://missiveapp.com) · [shortcut.com](https://www.shortcut.com) · [taskade.com](https://www.taskade.com)

### Structured work

Give dates and statuses their own fields so they remain filterable after export.

[meistertask.com](https://www.meistertask.com) · [wrike.com](https://www.wrike.com) · [smartsheet.com](https://www.smartsheet.com) · [coda.io](https://coda.io)

### Visual language

Use five playful illustrations as consistent cues. Reserve bright solid purple for the main action.

[figma.com](https://www.figma.com) · [canva.com](https://www.canva.com) · [pitch.com](https://www.pitch.com) · [slack.com](https://www.slack.com) · [loom.com](https://www.loom.com)

### Forms and communication

Limit required details, use familiar language and surface errors inside the active form.

[typeform.com](https://www.typeform.com) · [tally.so](https://www.tally.so) · [mailchimp.com](https://www.mailchimp.com)

### Accessibility

Use labelled controls, text in every status, keyboard focus and reduced motion. A full assistive-technology audit remains open.

[getstark.co](https://www.getstark.co) · [w3.org](https://www.w3.org/WAI/)

### Shared data

Use one persistent database with a read-only reporting workflow in Google Sheets.

[twenty.com](https://www.twenty.com) · [baserow.io](https://www.baserow.io) · [nocodb.com](https://www.nocodb.com)

### Service enquiries

Capture interest quickly. Leave proposal and project delivery workflows for a later version.

[dubsado.com](https://www.dubsado.com) · [honeybook.com](https://www.honeybook.com) · [leadsquared.com](https://www.leadsquared.com) · [crisp.chat](https://www.crisp.chat)

## GitHub projects

| Repository | Decision for Leadloop |
| --- | --- |
| [twentyhq/twenty](https://github.com/twentyhq/twenty) | Design a lead as a small record with editable fields. |
| [frappe/crm](https://github.com/frappe/crm) | Keep the sales flow focused on leads and follow-ups. |
| [chatwoot/chatwoot](https://github.com/chatwoot/chatwoot) | Keep inbound history in the record instead of a separate chat dashboard. |
| [nocodb/nocodb](https://github.com/nocodb/nocodb) | Show a grid and a board over the same records. |
| [baserow/baserow](https://github.com/baserow/baserow) | Use stable identifiers independent of display order. |
| [makeplane/plane](https://github.com/makeplane/plane) | Use simple owner and state filters. |
| [wekan/wekan](https://github.com/wekan/wekan) | Make each column a visible stage. |
| [plankanban/planka](https://github.com/plankanban/planka) | Give board cards short names and clear owners. |
| [salesagility/SuiteCRM](https://github.com/salesagility/SuiteCRM) | Keep acquisition details next to contact information. |
| [espocrm/espocrm](https://github.com/espocrm/espocrm) | Separate phone and email and validate both. |
| [n8n-io/n8n](https://github.com/n8n-io/n8n) | Make event replay safe and expose sync failures. |
| [googleworkspace/node-samples](https://github.com/googleworkspace/node-samples) | Separate Google access from local workspace state. |
| [fbsamples/whatsapp-api-examples](https://github.com/fbsamples/whatsapp-api-examples) | Handle batched WhatsApp message events and verify webhook requests. |

## Integration references

- [Meta webhook verification and signatures](https://developers.facebook.com/docs/graph-api/webhooks/getting-started)
- [WhatsApp ad referral example](https://omni.z-api.io/academy/articles/whatsapp-click-to-whatsapp-ads-free-entry-point/?lang=en)
- [Google OAuth for server apps](https://developers.google.com/identity/protocols/oauth2/web-server)
- [Gmail drafts](https://developers.google.com/workspace/gmail/api/guides/drafts)
- [Sheets scopes](https://developers.google.com/workspace/sheets/api/scopes)
- [Sheets batch updates](https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets/batchUpdate)

