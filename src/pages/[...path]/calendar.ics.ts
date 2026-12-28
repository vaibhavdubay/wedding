/** All the ceremonies of one invitation in one calendar file, for example /groom/calendar.ics. */
import type { APIRoute } from 'astro';
import { getInvitationRoutes } from '../../i18n/ui';
import { calendarResponse, createCalendar } from '../../lib/calendar';
import { getCalendarOptions, getInvitation, type Lang, type View } from '../../lib/content';

export const getStaticPaths = getInvitationRoutes;

export const GET: APIRoute<{ lang: Lang; view: View }> = ({ props: { lang, view } }) => {
  const invitation = getInvitation(lang, view);
  return calendarResponse(createCalendar(invitation.events, getCalendarOptions(invitation, lang, view)));
};
