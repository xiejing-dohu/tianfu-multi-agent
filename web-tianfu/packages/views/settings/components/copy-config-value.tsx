import { toast } from "sonner";
import { copyText } from "@tianfu/ui/lib/clipboard";
import { useT } from "../../i18n";

export function CopyConfigValue({ value, trailer = false }: { value: string; trailer?: boolean }) {
  const { t } = useT("settings");
  return (
    <button type="button" className="font-medium text-brand underline underline-offset-2"
      onClick={async () => {
        if (await copyText(value)) toast.success(t(($) => $.vcs.copied));
        else toast.error(t(($) => $.vcs.copy_failed));
      }}>
      {trailer ? t(($) => $.copy_git_trailer) : t(($) => $.copy_config_name)}
    </button>
  );
}
