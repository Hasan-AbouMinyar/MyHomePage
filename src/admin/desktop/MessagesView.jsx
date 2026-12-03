import { useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  Archive,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  MoreHorizontal,
  Reply,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { STATUS_LABELS, formatDateTime, formatNumber, formatRelative } from '../lib/format';
import { ConfirmDialog } from './ConfirmDialog';
import { useMessageActions } from './useMessageActions';

const statusStyles = {
  new: 'border-transparent bg-ios-tint text-white',
  read: 'text-muted-foreground',
  archived: 'border-transparent bg-muted text-muted-foreground',
};

export function StatusBadge({ status }) {
  return (
    <Badge variant="outline" className={cn('shrink-0 rounded-full px-2 font-medium', statusStyles[status])}>
      {status === 'new' && <span className="me-1.5 inline-block h-1.5 w-1.5 rounded-full bg-white" />}
      {STATUS_LABELS[status] || status}
    </Badge>
  );
}

const replyHref = (message) =>
  `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;

function RowActions({ message, actions }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(event) => event.stopPropagation()} aria-label="إجراءات">
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44" onClick={(event) => event.stopPropagation()}>
        <DropdownMenuItem asChild>
          <a href={replyHref(message)}><Reply /> رد بالبريد</a>
        </DropdownMenuItem>
        {message.status !== 'read' && (
          <DropdownMenuItem onSelect={() => actions.setStatus(message, 'read')}><MailOpen /> تعيين كمقروءة</DropdownMenuItem>
        )}
        {message.status !== 'archived' && (
          <DropdownMenuItem onSelect={() => actions.setStatus(message, 'archived')}><Archive /> أرشفة</DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => actions.setPendingDelete(message)}>
          <Trash2 /> حذف
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MessageSheet({ message, open, onOpenChange, data, actions }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        {message && (
          <>
            <SheetHeader className="border-b p-6">
              <div className="flex items-center gap-2">
                <StatusBadge status={message.status} />
                <span className="text-xs text-muted-foreground">{formatDateTime(message.created_at)}</span>
              </div>
              <SheetTitle className="text-xl leading-snug">{message.subject}</SheetTitle>
              <SheetDescription>
                {message.name} · <span dir="ltr">{message.email}</span>
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-6">
              <p className="whitespace-pre-wrap text-[15px] leading-8" dir="auto">{message.message}</p>
            </div>
            <div className="flex flex-wrap gap-2 border-t p-4">
              <Button asChild>
                <a href={replyHref(message)}><Reply /> رد بالبريد</a>
              </Button>
              {message.status !== 'read' && (
                <Button variant="outline" disabled={data.busyId === `${message.id}:read`} onClick={() => actions.setStatus(message, 'read')}>
                  <MailOpen /> مقروءة
                </Button>
              )}
              {message.status !== 'archived' && (
                <Button variant="outline" disabled={data.busyId === `${message.id}:archived`} onClick={() => actions.setStatus(message, 'archived')}>
                  <Archive /> أرشفة
                </Button>
              )}
              <Button variant="ghost" className="ms-auto text-destructive hover:text-destructive" onClick={() => actions.setPendingDelete(message)}>
                <Trash2 /> حذف
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function MessagesView({ data, openId, onOpen, onClose }) {
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [sorting, setSorting] = useState([{ id: 'created_at', desc: true }]);
  const actions = useMessageActions(data);

  const rows = useMemo(
    () => (status === 'all' ? data.messages : data.messages.filter((message) => message.status === status)),
    [data.messages, status]
  );

  const columns = [
    {
      id: 'sender',
      accessorFn: (row) => `${row.name} ${row.email}`,
      header: 'المرسل',
      cell: ({ row }) => (
        <div className="min-w-0">
          <p className={cn('truncate', row.original.status === 'new' && 'font-semibold')}>{row.original.name}</p>
          <p className="truncate text-xs text-muted-foreground" dir="ltr">{row.original.email}</p>
        </div>
      ),
    },
    {
      accessorKey: 'subject',
      header: 'الموضوع',
      cell: ({ row }) => (
        <div className="min-w-0 max-w-[28rem]">
          <p className={cn('truncate', row.original.status === 'new' && 'font-semibold')}>{row.original.subject}</p>
          <p className="truncate text-xs text-muted-foreground">{row.original.message}</p>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'الحالة',
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'created_at',
      header: ({ column }) => (
        <Button variant="ghost" size="sm" className="-ms-3 h-8" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
          التاريخ <ArrowUpDown />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground" title={formatDateTime(row.original.created_at)}>
          {formatRelative(row.original.created_at)}
        </span>
      ),
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">إجراءات</span>,
      cell: ({ row }) => <RowActions message={row.original} actions={actions} />,
    },
  ];

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter: query },
    onSortingChange: setSorting,
    onGlobalFilterChange: setQuery,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: (row, _id, value) => {
      const needle = String(value || '').toLowerCase();
      const { name, email, subject, message } = row.original;
      return [name, email, subject, message].some((field) => String(field || '').toLowerCase().includes(needle));
    },
    initialState: { pagination: { pageSize: 12 } },
  });

  const openMessage = data.messages.find((message) => message.id === openId) || null;

  return (
    <div className="flex flex-col gap-4 px-4 py-4 md:py-6 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={status} onValueChange={(value) => { setStatus(value); table.setPageIndex(0); }}>
          <TabsList>
            {['all', 'new', 'read', 'archived'].map((key) => (
              <TabsTrigger key={key} value={key} className="group gap-1.5">
                {STATUS_LABELS[key]}
                <Badge
                  variant="secondary"
                  className={cn(
                    'h-5 min-w-5 justify-center rounded-full px-1.5 text-[11px] tabular-nums transition-colors group-data-[state=active]:bg-ios-tint group-data-[state=active]:text-white',
                    key === 'new' && data.stats.new > 0 && 'bg-ios-tint/10 text-ios-tint',
                  )}
                >
                  {formatNumber(key === 'all' ? data.stats.total : data.stats[key])}
                </Badge>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث بالاسم أو الموضوع…" className="ps-9" />
        </div>
      </div>

      {data.error && <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{data.error}</p>}

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => onOpen(row.original.id)}
                  className={cn('cursor-pointer', row.original.status === 'new' && 'bg-zinc-500/[0.03]')}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-32 text-center text-muted-foreground">
                  {data.loading ? 'جارٍ التحميل…' : query ? 'لا توجد نتائج مطابقة.' : 'لا توجد رسائل.'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{formatNumber(table.getFilteredRowModel().rows.length)} رسالة</span>
        <div className="flex items-center gap-2">
          <span>صفحة {formatNumber(table.getState().pagination.pageIndex + 1)} من {formatNumber(Math.max(1, table.getPageCount()))}</span>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="الصفحة السابقة">
            <ChevronRight />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="الصفحة التالية">
            <ChevronLeft />
          </Button>
        </div>
      </div>

      <MessageSheet
        message={openMessage}
        open={Boolean(openMessage)}
        onOpenChange={(open) => !open && onClose()}
        data={data}
        actions={actions}
      />
      <ConfirmDialog
        open={Boolean(actions.pendingDelete)}
        onOpenChange={(open) => !open && actions.setPendingDelete(null)}
        title="حذف الرسالة نهائيًا؟"
        description="لا يمكن التراجع عن هذا الإجراء."
        busy={Boolean(data.busyId)}
        onConfirm={async () => {
          const id = actions.pendingDelete?.id;
          const result = await actions.confirmDelete();
          if (result.ok && id === openId) onClose();
        }}
      />
    </div>
  );
}
