import { DashboardOutlined, UnorderedListOutlined, CloseOutlined, InfoOutlined, EditOutlined, DeleteOutlined, SnippetsOutlined, UserOutlined } from "@ant-design/icons";

export type IconKey =
  "DashboardOutlined" |
  "UnorderedListOutlined" |
  "CloseOutlined" |
  "InfoOutlined" |
  "EditOutlined" |
  "DeleteOutlined" |
  "SnippetsOutlined" |
  "UserOutlined";

const ICON_MAP: Record<IconKey, React.ReactNode> = {
  DashboardOutlined: <DashboardOutlined />,
  UnorderedListOutlined: <UnorderedListOutlined />,
  CloseOutlined: <CloseOutlined />,
  InfoOutlined: <InfoOutlined />,
  EditOutlined: <EditOutlined />,
  DeleteOutlined: <DeleteOutlined />,
  SnippetsOutlined: <SnippetsOutlined />,
  UserOutlined: <UserOutlined />,
}

export function getIcon(iconKey: IconKey): React.ReactNode {
  return ICON_MAP[iconKey] || null;
}