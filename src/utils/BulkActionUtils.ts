/*
Copyright (C) 2026  Cloudbase Solutions SRL
This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.
This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.
You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <http://www.gnu.org/licenses/>.
*/

import type { AlertInfoLevel } from "@src/@types/NotificationItem";
import notificationStore from "@src/stores/NotificationStore";

type BulkActionAlertOptions = {
  requests: Promise<unknown>[];
  message: string;
  getPartialMessage: (count: string) => string;
  level?: AlertInfoLevel;
};

/**
 * Waits for the server to answer every request and only then shows the action's
 * message, so that it never appears for an action which was entirely rejected.
 * The errors of the rejected requests are already shown by `ApiCaller`.
 * @returns `true` if all the requests were accepted
 */
export const alertBulkAction = async (
  options: BulkActionAlertOptions,
): Promise<boolean> => {
  const { requests, message, getPartialMessage, level } = options;
  const results = await Promise.allSettled(requests);
  const total = results.length;
  const accepted = results.filter(r => r.status === "fulfilled").length;

  results.forEach(result => {
    if (result.status === "rejected") {
      console.error(result.reason);
    }
  });

  if (accepted === 0) {
    return false;
  }
  if (accepted < total) {
    notificationStore.alert(getPartialMessage(`${accepted} of ${total}`));
    return false;
  }
  notificationStore.alert(message, level);
  return true;
};
