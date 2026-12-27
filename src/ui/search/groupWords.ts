import type { Messages } from '../../i18n';
import type { FinderGroup, ReportGroup } from '../../indicators';

export function getGroupName(messages: Messages, group: FinderGroup | ReportGroup): string {
  if (group.type === 'collection') return messages.collections[group.id];
  if (group.type === 'theme') return messages.categories[group.id];
  if (group.type === 'main') return messages.mainIndicators;
  return group.type === 'recent' ? messages.recentIndicators : messages.allIndicators;
}
