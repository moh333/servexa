export {
  createDevice,
  deleteDevice,
  getDevice,
  listCustomersDropdown,
  listDevices,
  updateDevice,
  type ListDevicesParams,
} from './api/devices.api';
export { DeviceCard, type DeviceCardProps } from './components/DeviceCard';
export {
  DeviceFilters,
  type DeviceFiltersProps,
} from './components/DeviceFilters';
export {
  DeviceForm as DeviceFormComponent,
  type DeviceFormProps,
} from './components/DeviceForm';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export {
  StatusBadge,
  type StatusBadgeProps,
  type DeviceStatusValue,
  WarrantyBadge,
  type WarrantyBadgeProps,
  type WarrantyEvaluation,
  evaluateWarranty,
} from '../../shared/components/ui';
export { useDevice, type UseDeviceResult } from './hooks/useDevice';
export {
  useDeviceMutations,
  type UseDeviceMutationsResult,
} from './hooks/useDeviceMutations';
export {
  useDevices,
  type UseDevicesParams,
  type UseDevicesResult,
} from './hooks/useDevices';
export { DeviceDetail } from './screens/DeviceDetail';
export { DeviceFormScreen as DeviceForm } from './screens/DeviceForm';
export { DevicesList } from './screens/DevicesList';
export type {
  ActiveContractSummary,
  CustomerOption,
  CustomerSummary,
  Device,
  DeviceCategory,
  DeviceFiltersState,
  DevicePayload,
  DeviceResponse,
  DeviceStatus,
  CustomersDropdownResponse,
  PaginatedDevicesResponse,
  PaginationMeta,
} from './types';
