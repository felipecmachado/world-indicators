import type { Messages } from '../../i18n';
import type { FinderGroup } from '../../indicators';

export function getGroupName(messages: Messages, group: FinderGroup): string {
  if (group.type === 'collection') return messages.collections[group.id].name;
  if (group.type === 'theme') return messages.categories[group.id];
  return group.type === 'recent' ? messages.recentIndicators : messages.allIndicators;
}
