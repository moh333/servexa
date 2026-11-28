export {
  createCustomer,
  deleteCustomer,
  getCustomer,
  listCustomers,
  listCustomersDropdown,
  updateCustomer,
  type ListCustomersParams,
} from './api/customers.api';
export {
  CustomerCard,
  type CustomerCardProps,
} from './components/CustomerCard';
export {
  CustomerForm as CustomerFormComponent,
  type CustomerFormProps,
} from './components/CustomerForm';
export { useCustomer, type UseCustomerResult } from './hooks/useCustomer';
export {
  useCustomerMutations,
  type UseCustomerMutationsResult,
} from './hooks/useCustomerMutations';
export {
  useCustomers,
  type UseCustomersParams,
  type UseCustomersResult,
} from './hooks/useCustomers';
export { CustomerDetail } from './screens/CustomerDetail';
export { CustomerFormScreen as CustomerForm } from './screens/CustomerForm';
export { CustomersList } from './screens/CustomersList';
export type {
  Customer,
  CustomerPaginationMeta,
  CustomerPayload,
  CustomerResponse,
  CustomersDropdownResponse,
  PaginatedCustomersResponse,
} from './types';
