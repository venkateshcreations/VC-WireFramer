import { useEffect, useState } from 'react';
import { ArrowUpRight, CloudOff, Cpu, FolderOpen, ShieldCheck } from 'lucide-react';
import { APP_NAME } from '../../constants';
import { getDesktop, openExternal } from '../../lib/desktop';
import { Modal } from '../ui/Modal';
import type { AppInfo } from '../../types';

const DESIGNER = 'Venkatesh Ammireddy';
const DESIGNER_ROLES = 'Creative UX Director · AI-Native UX Architect · Design Director';
const DESIGNER_PORTFOLIO = 'https://venkateshcreations.github.io/portfolio/';

export function AboutDialog({ onClose }: { onClose: () => void }) {
  const [info, setInfo] = useState<AppInfo | null>(null);
  const desktop = getDesktop();

  useEffect(() => {
    if (!desktop) return;
    let alive = true;
    void desktop.app.getInfo().then((value) => {
      if (alive) setInfo(value);
    });
    return () => {
      alive = false;
    };
  }, [desktop]);

  return (
    <Modal
      title={`About ${APP_NAME}`}
      subtitle="A local-first wireframing and click-through prototyping studio."
      onClose={onClose}
      footer={
        <>
          {desktop ? (
            <button type="button" className="button secondary" onClick={() => void desktop.shell.openStorage()}>
              <FolderOpen size={14} /> App data
            </button>
          ) : null}
          <button type="button" className="button primary" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      <div className="about-body">
        <div className="about-mark">
          <span className="logo-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <div>
            <h3>{APP_NAME}</h3>
            <p>Version {info?.version ?? '1.0.0'}</p>
          </div>
        </div>

        <div className="about-author">
          <div>
            <span className="about-eyebrow">Designed and built by</span>
            <strong>{DESIGNER}</strong>
            <span className="about-roles">{DESIGNER_ROLES}</span>
          </div>
          <button
            type="button"
            className="button secondary"
            onClick={() => openExternal(DESIGNER_PORTFOLIO)}
            aria-label={`Open ${DESIGNER}'s portfolio`}
          >
            Portfolio <ArrowUpRight size={13} />
          </button>
        </div>

        <div className="about-points">
          <div>
            <CloudOff size={18} />
            <strong>Completely offline</strong>
            <span>No accounts, cloud services, telemetry or network requests.</span>
          </div>
          <div>
            <ShieldCheck size={18} />
            <strong>Your files stay yours</strong>
            <span>Projects are plain .vcwf files with embedded images.</span>
          </div>
          <div>
            <Cpu size={18} />
            <strong>Built for the desktop</strong>
            <span>Electron + React with a secure, sandboxed renderer.</span>
          </div>
        </div>

        <div className="about-meta">
          <span>Electron {info?.electron ?? '—'}</span>
          <span>Chromium {info?.chrome ?? '—'}</span>
          <span>Node {info?.node ?? '—'}</span>
          <span>
            {info?.platform ?? 'web'} / {info?.arch ?? 'browser'}
          </span>
        </div>
        <p className="about-license">
          VC-WireFramer is an independent wireframing tool. See the project README for license and third-party notices.
        </p>
      </div>
    </Modal>
  );
}
