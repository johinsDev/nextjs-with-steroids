import { task } from "@trigger.dev/sdk/v3";

import { MailTransportContract, NodeMailerMessage } from "@/lib/mail/mail-types";

type MailSendingTaskData = {
  mailerName: string;
  message: NodeMailerMessage;
};

export const mailSendingTask = task({
  id: "mail:sending",
  maxDuration: 300,
  run: async (data: MailSendingTaskData) => {
    console.log(data);
  },
});

type MailSentTaskData = {
  mailerName: string;
  message: NodeMailerMessage;
  response: Awaited<ReturnType<MailTransportContract["send"]>>;
};

export const mailSentTask = task({
  id: "mail:sent",
  maxDuration: 300,
  run: async (data: MailSentTaskData) => {
    console.log(data);
  },
});
