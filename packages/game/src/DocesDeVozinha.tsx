"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
} from "react";

type UnityInstance = {
  Quit: () => Promise<void>;
  SetFullscreen: (fullscreen: number) => void;
};

type UnityConfig = {
  arguments: string[];
  dataUrl: string;
  frameworkUrl: string;
  codeUrl: string;
  streamingAssetsUrl: string;
  companyName: string;
  productName: string;
  productVersion: string;
  autoSyncPersistentDataPath: boolean;
  matchWebGLToCanvasSize: boolean;
  fullscreenElementID?: string;
};

declare global {
  interface Window {
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: UnityConfig,
      onProgress?: (progress: number) => void,
    ) => Promise<UnityInstance>;
  }
}

const BUILD_NAME = "doces-de-vozinha-webgl";
const DEFAULT_BASE_PATH = "/doces-de-vozinha";
const DEFAULT_CONTAINER_ID = "doces-de-vozinha-root";

export type DocesDeVozinhaHandle = {
  setFullscreen: (enabled?: boolean) => Promise<void>;
};

export type DocesDeVozinhaProps = {
  /** Pasta pública do build. No Next, os arquivos ficam em `apps/web/public/doces-de-vozinha`. */
  basePath?: string;
  className?: string;
  style?: CSSProperties;
  /** Elemento que entra em tela cheia. Precisa conter o canvas do jogo. */
  fullscreenTargetId?: string;
  onReadyChange?: (ready: boolean) => void;
};

function loadUnityLoader(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (window.createUnityInstance) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-unity-loader="${src}"]`,
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error(`Falha ao carregar ${src}`)),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.unityLoader = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
    document.body.appendChild(script);
  });
}

const DocesDeVozinha = forwardRef<DocesDeVozinhaHandle, DocesDeVozinhaProps>(
  function DocesDeVozinha(
    {
      basePath = DEFAULT_BASE_PATH,
      className,
      style,
      fullscreenTargetId,
      onReadyChange,
    },
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const instanceRef = useRef<UnityInstance | null>(null);
    const [progress, setProgress] = useState(0);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const containerId = fullscreenTargetId ?? DEFAULT_CONTAINER_ID;

    useImperativeHandle(ref, () => ({
      async setFullscreen(enabled = true) {
        if (!enabled) {
          if (document.fullscreenElement) {
            await document.exitFullscreen();
          }
          return;
        }

        const target =
          document.getElementById(containerId) ?? canvasRef.current ?? undefined;
        if (target?.requestFullscreen) {
          await target.requestFullscreen();
          return;
        }

        instanceRef.current?.SetFullscreen(1);
      },
    }),
    [containerId],
  );

    useEffect(() => {
      onReadyChange?.(ready);
    }, [onReadyChange, ready]);

    useEffect(() => {
      let cancelled = false;
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }

      const root = basePath.replace(/\/$/, "");
      const buildUrl = `${root}/Build`;

      (async () => {
        try {
          await loadUnityLoader(`${buildUrl}/${BUILD_NAME}.loader.js`);
          if (cancelled || !window.createUnityInstance) {
            return;
          }

          const instance = await window.createUnityInstance(
            canvas,
            {
              arguments: [],
              dataUrl: `${buildUrl}/${BUILD_NAME}.data`,
              frameworkUrl: `${buildUrl}/${BUILD_NAME}.framework.js`,
              codeUrl: `${buildUrl}/${BUILD_NAME}.wasm`,
              streamingAssetsUrl: `${root}/StreamingAssets`,
              companyName: "DefaultCompany",
              productName: "Mundo dos Doces",
              productVersion: "1.0",
              autoSyncPersistentDataPath: true,
              matchWebGLToCanvasSize: true,
              fullscreenElementID: containerId,
            },
            (value) => {
              if (!cancelled) {
                setProgress(value);
              }
            },
          );

          if (cancelled) {
            await instance.Quit();
            return;
          }

          instanceRef.current = instance;
          setReady(true);
          setProgress(1);
        } catch (err) {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : String(err));
          }
        }
      })();

      return () => {
        cancelled = true;
        const instance = instanceRef.current;
        instanceRef.current = null;
        setReady(false);
        if (instance) {
          instance.Quit().catch(() => undefined);
        }
      };
    }, [basePath, containerId]);

    return (
      <div
        id={fullscreenTargetId ? undefined : DEFAULT_CONTAINER_ID}
        className={className}
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          minHeight: 480,
          background: "#231f20",
          overflow: "hidden",
          touchAction: "none",
          ...style,
        }}
      >
        <canvas
          id="unity-canvas"
          ref={canvasRef}
          tabIndex={-1}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            outline: "none",
            touchAction: "none",
          }}
        />
        {!ready && !error && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff4d6",
              fontFamily: "sans-serif",
              background: "rgba(35, 31, 32, 0.72)",
            }}
          >
            Carregando {Math.round(progress * 100)}%
          </div>
        )}
        {error && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              color: "#fff4d6",
              fontFamily: "sans-serif",
              textAlign: "center",
              background: "#231f20",
            }}
          >
            {error}
          </div>
        )}
      </div>
    );
  },
);

export default DocesDeVozinha;
