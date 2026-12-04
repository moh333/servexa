import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  Edit3,
  Eye,
  MapPin,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  Input,
  PageHeader,
  Select,
  formatNumber,
  interpolate,
  useDebounce,
  useLocale,
  type DataTableColumn,
  type DataTableSortState,
  useRole,
} from '@servexa/shared';
import { ImportFilterBanner, useImportFilter } from '../../imports';
import { CustomerFormModal } from '../components/CustomerFormModal';
import { useCustomerMutations } from '../hooks/useCustomerMutations';
import { useCustomers } from '../hooks/useCustomers';
import { useCustomersDropdown } from '../hooks/useCustomersDropdown';
import type { Customer, CustomerPayload } from '../types';
import '../customers.css';

export function CustomersList() {
  const { locale, t } = useLocale();
  const { can } = useRole();
  // Viewing is the route's ability; adding, editing and deleting are separate
  const canManage = can('manage_customers');
  const canDelete = can('delete_customers');

  const [searchInput, setSearchInput] = useState<string>('');
  const [governorateFilter, setGovernorateFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const { importId, clear: clearImportFilter } = useImportFilter();
  const [sort, setSort] = useState<DataTableSortState | null>(null);

  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    customers,
    currentPage,
    lastPage,
    total,
    loading,
    error,
    refresh,
  } = useCustomers({
    importId,
    governorate: governorateFilter,
    search: debouncedSearch,
    page,
  });

  const { customers: dropdownCustomers, refresh: refreshDropdown } =
    useCustomersDropdown();

  const {
    saving,
    acting,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
  } = useCustomerMutations();

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(
    null,
  );

  const [openMenuCustomerId, setOpenMenuCustomerId] = useState<number | null>(
    null,
  );
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (openMenuCustomerId === null) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        event.target instanceof Node &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setOpenMenuCustomerId(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuCustomerId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [openMenuCustomerId]);

  const governorateOptions = useMemo(() => {
    const set = new Set<string>();
    for (const c of dropdownCustomers) {
      if (c.governorate && c.governorate.trim()) {
        set.add(c.governorate.trim());
      }
    }
    for (const c of customers) {
      if (c.governorate && c.governorate.trim()) {
        set.add(c.governorate.trim());
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [dropdownCustomers, customers]);

  const sortedCustomers = useMemo(() => {
    if (!sort) {
      return customers;
    }

    const copy = [...customers];
    const dirFactor = sort.direction === 'asc' ? 1 : -1;

    copy.sort((a, b) => {
      switch (sort.key) {
        case 'name':
          return a.name.localeCompare(b.name) * dirFactor;
        case 'governorate':
          return (
            (a.governorate ?? '').localeCompare(b.governorate ?? '') * dirFactor
          );
        case 'city':
          return a.city.localeCompare(b.city) * dirFactor;
        case 'phone':
          return (a.phone ?? '').localeCompare(b.phone ?? '') * dirFactor;
        case 'active_contracts_count':
          return (
            (a.active_contracts_count - b.active_contracts_count) * dirFactor
          );
        case 'devices_count':
          return (a.devices_count - b.devices_count) * dirFactor;
        default:
          return 0;
      }
    });

    return copy;
  }, [customers, sort]);

  const handleOpenCreate = () => {
    clearMutationError();
    setEditingCustomer(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setOpenMenuCustomerId(null);
    clearMutationError();
    setEditingCustomer(customer);
    setFormOpen(true);
  };

  const handleSubmitForm = async (payload: CustomerPayload) => {
    try {
      if (editingCustomer) {
        await update(editingCustomer.id, payload);
      } else {
        await create(payload);
      }
      setFormOpen(false);
      setEditingCustomer(null);
      refresh();
      refreshDropdown();
    } catch {
      // 422 errors stay on CustomerFormModal via mutationError
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCustomer) {
      return;
    }
    try {
      await remove(deletingCustomer.id);
      setDeletingCustomer(null);
      refresh();
      refreshDropdown();
    } catch {
      // 422 errors surface on ConfirmDialog
    }
  };

  const columns: readonly DataTableColumn<Customer>[] = [
    {
      key: 'name',
      header: t.portal.customers.columns.name,
      render: (row) => (
        <div className="portal-entity-cell">
          <Link
            to={`/customers/${row.id}`}
            className="portal-entity-cell__link"
          >
            {row.name}
          </Link>
          {row.code ? (
            <span className="portal-entity-cell__code">{row.code}</span>
          ) : null}
        </div>
      ),
    },
    {
      key: 'governorate',
      header: t.portal.customers.columns.governorate,
      render: (row) => (
        <span>{row.governorate || t.portal.common.notSpecified}</span>
      ),
    },
    {
      key: 'city',
      header: t.portal.customers.columns.city,
      render: (row) => <span>{row.city || t.portal.common.notSpecified}</span>,
    },
    {
      key: 'phone',
      header: t.portal.customers.columns.phone,
      render: (row) => (
        <span className="portal-cell-ltr">
          {row.phone || t.portal.common.notSpecified}
        </span>
      ),
    },
    {
      key: 'active_contracts_count',
      header: t.portal.customers.columns.activeContractsCount,
      align: 'center',
      render: (row) => (
        <span className="portal-count-badge">
          {formatNumber(row.active_contracts_count ?? 0, locale)}
        </span>
      ),
    },
    {
      key: 'devices_count',
      header: t.portal.customers.columns.devicesCount,
      align: 'center',
      render: (row) => (
        <span className="portal-count-badge">
          {formatNumber(row.devices_count ?? 0, locale)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: t.portal.customers.columns.actions,
      align: 'end',
      width: '88px',
      sortable: false,
      render: (row) => {
        const isOpen = openMenuCustomerId === row.id;
        return (
          <div
            ref={isOpen ? menuContainerRef : undefined}
            className="portal-row-actions"
          >
            <button
              type="button"
              className="portal-row-actions__trigger"
              aria-label={t.portal.customers.actions.menuAria}
              aria-expanded={isOpen}
              aria-haspopup="menu"
              onClick={() =>
                setOpenMenuCustomerId((prev) =>
                  prev === row.id ? null : row.id,
                )
              }
            >
              <MoreHorizontal size={18} strokeWidth={1.75} />
            </button>

            {isOpen ? (
              <div className="portal-row-actions__menu" role="menu">
                <Link
                  to={`/customers/${row.id}`}
                  role="menuitem"
                  className="portal-row-actions__item"
                  onClick={() => setOpenMenuCustomerId(null)}
                >
                  <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.portal.customers.actions.view}</span>
                </Link>

                {canManage ? (
                  <button
                    type="button"
                    role="menuitem"
                    className="portal-row-actions__item"
                    onClick={() => handleOpenEdit(row)}
                  >
                    <Edit3 size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t.portal.customers.actions.edit}</span>
                  </button>
                ) : null}

                {canDelete ? (
                  <>
                    <div className="portal-user-menu__divider" />
                    <button
                      type="button"
                      role="menuitem"
                      className="portal-row-actions__item portal-row-actions__item--danger"
                      onClick={() => {
                        setOpenMenuCustomerId(null);
                        clearMutationError();
                        setDeletingCustomer(row);
                      }}
                    >
                      <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>{t.portal.customers.actions.delete}</span>
                    </button>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="portal-customers-screen">
      <PageHeader
        title={t.portal.customers.title}
        subtitle={t.portal.customers.subtitle}
        actions={
          canManage ? (
            <Button
              type="button"
              variant="primary"
              icon={<Plus size={18} strokeWidth={1.75} />}
              onClick={handleOpenCreate}
            >
              {t.portal.customers.addCustomer}
            </Button>
          ) : undefined
        }
      />

      {importId ? (
        <ImportFilterBanner
          importId={importId}
          onClear={() => {
            clearImportFilter();
            setPage(1);
          }}
        />
      ) : null}

      <section
        className="portal-customers-toolbar"
        aria-label={t.portal.customers.title}
      >
        <div className="portal-customers-toolbar__search">
          <Input
            type="search"
            placeholder={t.portal.customers.searchPlaceholder}
            aria-label={t.portal.customers.searchPlaceholder}
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            leadingIcon={<Search size={20} strokeWidth={1.75} />}
          />
        </div>

        <div className="portal-customers-toolbar__filter">
          <Select
            aria-label={t.portal.customers.filterGovernorate}
            value={governorateFilter}
            onChange={(e) => {
              setGovernorateFilter(e.target.value);
              setPage(1);
            }}
            leadingIcon={<MapPin size={18} strokeWidth={1.75} />}
          >
            <option value="">{t.portal.customers.allGovernorates}</option>
            {governorateOptions.map((gov) => (
              <option key={gov} value={gov}>
                {gov}
              </option>
            ))}
          </Select>
        </div>
      </section>

      {error ? (
        <Card className="portal-module-empty" role="alert">
          <span className="portal-module-empty__icon portal-module-empty__icon--danger">
            <AlertTriangle size={24} strokeWidth={1.75} />
          </span>
          <p className="portal-module-empty__title">{error}</p>
          <Button
            type="button"
            variant="secondary"
            icon={<RefreshCw size={16} strokeWidth={1.75} />}
            onClick={refresh}
          >
            {t.dashboard.retry}
          </Button>
        </Card>
      ) : (
        <DataTable
          columns={columns}
          rows={sortedCustomers}
          loading={loading}
          sort={sort}
          onSortChange={setSort}
          pagination={{
            currentPage,
            lastPage,
            total,
            onPageChange: setPage,
          }}
          emptyState={
            <div className="portal-module-empty">
              <span className="portal-module-empty__icon" aria-hidden="true">
                <Building2 size={24} strokeWidth={1.75} />
              </span>
              <h2 className="portal-module-empty__title">
                {t.portal.customers.emptyTitle}
              </h2>
              <p className="portal-module-empty__description">
                {t.portal.customers.emptyDescription}
              </p>
            </div>
          }
        />
      )}

      <CustomerFormModal
        key={
          editingCustomer
            ? `edit-${editingCustomer.id}`
            : formOpen
              ? 'create-open'
              : 'closed'
        }
        open={formOpen}
        initialCustomer={editingCustomer}
        saving={saving}
        apiError={formOpen ? mutationError : null}
        onSubmit={handleSubmitForm}
        onClose={() => {
          setFormOpen(false);
          setEditingCustomer(null);
          clearMutationError();
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingCustomer)}
        title={t.portal.customers.actions.confirmDeleteTitle}
        message={
          deletingCustomer
            ? interpolate(t.portal.customers.actions.confirmDeleteMessage, {
                name: deletingCustomer.name,
              })
            : ''
        }
        confirmLabel={t.portal.customers.actions.confirmDeleteBtn}
        loading={acting}
        apiError={deletingCustomer ? mutationError : null}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeletingCustomer(null);
          clearMutationError();
        }}
      />
    </div>
  );
}
