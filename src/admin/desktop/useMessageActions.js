import { useState } from 'react';
import { toast } from 'sonner';

/** Message actions with toasts; shared by the row menu and the detail sheet. */
export function useMessageActions(data) {
  const [pendingDelete, setPendingDelete] = useState(null);

  const setStatus = async (message, status) => {
    const result = await data.setMessageStatus(message.id, status);
    if (!result.ok) toast.error(result.error);
    else if (status === 'archived') toast.success('تمت الأرشفة');
  };

  const confirmDelete = async () => {
    const result = await data.deleteMessage(pendingDelete.id);
    if (result.ok) toast.success('تم حذف الرسالة');
    else toast.error(result.error);
    setPendingDelete(null);
    return result;
  };

  return { setStatus, pendingDelete, setPendingDelete, confirmDelete };
}
