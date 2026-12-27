import { useMessages } from '../../i18n';
import { WindowPicker, type WindowPickerProps } from '../legend/WindowPicker';

export function ReportWindow(props: WindowPickerProps) {
  const messages = useMessages();
  return (
    <div className="report-window">
      <span className="small-caps">{messages.modes.change}</span>
      <WindowPicker {...props} />
    </div>
  );
}
