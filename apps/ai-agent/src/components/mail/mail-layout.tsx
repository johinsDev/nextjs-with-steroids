import { Body, Container, Font, Head, Html, Tailwind } from "@react-email/components";

export const MailLayout = ({
  children,
  withTailwind = true,
}: {
  children?: React.ReactNode;
  withTailwind?: boolean;
}) => {
  return (
    <Html>
      <Head>
        <Font
          fallbackFontFamily="Helvetica"
          fontFamily="Inter"
          fontStyle="normal"
          fontWeight={400}
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiA.woff2",
            format: "woff2",
          }}
        />
        <Font
          fallbackFontFamily="Helvetica"
          fontFamily="Inter"
          fontStyle="normal"
          fontWeight={600}
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v18/UcC73FwrK3iLTeHuS_fjbvMwCp50PDca1ZL7.woff2",
            format: "woff2",
          }}
        />
        <Font
          fallbackFontFamily="Helvetica"
          fontFamily="Inter"
          fontStyle="normal"
          fontWeight={700}
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v18/UcC73FwrK3iLTeHuS_fjbvMwCp50BTca1ZL7.woff2",
            format: "woff2",
          }}
        />
      </Head>

      <Body style={{ margin: 0, marginLeft: 12, marginRight: 12 }}>
        {(() => {
          const container = (
            <Container
              style={{
                marginLeft: "auto",
                marginRight: "auto",
                boxSizing: "border-box",
                paddingTop: "1rem",
                paddingBottom: "1rem",
                height: "100vh",
              }}
            >
              {children}
            </Container>
          );

          if (withTailwind) {
            return (
              <Tailwind
                config={{
                  theme: {
                    extend: {
                      colors: {
                        background: "oklch(1 0 0)",
                        foreground: "oklch(0.145 0 0)",
                        card: "oklch(1 0 0)",
                        "card-foreground": "oklch(0.145 0 0)",
                        popover: "oklch(1 0 0)",
                        "popover-foreground": "oklch(0.145 0 0)",
                        primary: "oklch(0.205 0 0)",
                        "primary-foreground": "oklch(0.985 0 0)",
                        secondary: "oklch(0.97 0 0)",
                        "secondary-foreground": "oklch(0.205 0 0)",
                        muted: "oklch(0.97 0 0)",
                        "muted-foreground": "oklch(0.556 0 0)",
                        accent: "oklch(0.97 0 0)",
                        "accent-foreground": "oklch(0.205 0 0)",
                        destructive: "oklch(0.577 0.245 27.325)",
                        border: "oklch(0.922 0 0)",
                        input: "oklch(0.922 0 0)",
                        ring: "oklch(0.708 0 0)",
                        "chart-1": "oklch(0.646 0.222 41.116)",
                        "chart-2": "oklch(0.6 0.118 184.704)",
                        "chart-3": "oklch(0.398 0.07 227.392)",
                        "chart-4": "oklch(0.828 0.189 84.429)",
                        "chart-5": "oklch(0.769 0.188 70.08)",
                        sidebar: "oklch(0.985 0 0)",
                        "sidebar-foreground": "oklch(0.145 0 0)",
                        "sidebar-primary": "oklch(0.205 0 0)",
                        "sidebar-primary-foreground": "oklch(0.985 0 0)",
                        "sidebar-accent": "oklch(0.97 0 0)",
                        "sidebar-accent-foreground": "oklch(0.205 0 0)",
                        "sidebar-border": "oklch(0.922 0 0)",
                        "sidebar-ring": "oklch(0.708 0 0)",
                      },
                      borderRadius: {
                        sm: "calc(0.625rem - 4px)",
                        md: "calc(0.625rem - 2px)",
                        lg: "0.625rem",
                        xl: "calc(0.625rem + 4px)",
                      },
                    },
                  },
                }}
              >
                {container}
              </Tailwind>
            );
          }

          return container;
        })()}
      </Body>
    </Html>
  );
};
