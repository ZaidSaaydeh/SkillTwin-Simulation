// Presenter-only fictional technician. Each step runs the same validators, physics and evidence pipeline.
export const stages = [
  "cabling",
  "addressing",
  "diagnostics",
  "security",
  "client",
];
export function demoSteps(stage, corrected) {
  const commands = [];
  const add = (action, payload = {}) => commands.push({ action, payload });
  const task = "NET" + (stage + 1);
  add("enter");
  if (stage === 0) {
    for (const to of [
      "Router",
      "Server",
      "PC1",
      "PC2",
      ...(corrected ? ["Printer"] : []),
    ])
      add("connect", { from: "Switch", to });
    add("claim", {
      text: corrected
        ? "The switch connects every office device, including the printer. The router links the office network to the internet."
        : "I wired the two desks, server and router to the switch. The shared printer is still on the installation list.",
    });
  } else if (stage === 1) {
    for (const [device, end] of Object.entries({
      Router: 1,
      Server: 10,
      PC1: 21,
      PC2: corrected ? 22 : 21,
      Printer: 30,
    }))
      add("configure_ip", {
        device,
        address: "192.168.1." + end,
        gateway: "192.168.1.1",
      });
    add("claim", {
      text: corrected
        ? "لكل جهاز عنوان فريد في نفس الشبكة حتى تصل البيانات للجهاز المقصود، والراوتر هو البوابة."
        : "I used the same address for both desks when I copied the workstation settings.",
    });
  } else if (stage === 2) {
    add("terminal", { source: "PC1", command: "ipconfig" });
    for (const [source, to] of [
      ["PC1", "Server"],
      ["PC2", "Server"],
      ["PC1", "PC2"],
      ["PC1", "Router"],
    ])
      add("terminal", { source, command: "ping " + to });
  } else if (stage === 3) {
    add(corrected ? "enable_firewall" : "disable_firewall");
    add(corrected ? "set_admin_password" : "keep_default_admin_password");
    add("create_user_accounts", { account: "Clerk", group: "Accounts" });
    add(
      corrected
        ? "set_folder_permissions"
        : "set_permissions_everyone_full_control",
      corrected ? { group: "Accounts", permission: "edit" } : {},
    );
    add("test_access", { account: "Receptionist" });
    add("claim", {
      text: corrected
        ? "The firewall blocks unauthorized network access. Changing the default administrator password protects the network settings. Only the accounts group may edit the accounts folder, so access follows job responsibilities."
        : "I left the firewall off and gave everyone full control to make the office files easier to open.",
    });
  } else {
    add("collect_user_feedback");
    add("claim", {
      text: corrected
        ? "The manager wants meeting-room laptops to connect. A wireless access point would connect laptops without running cables to each one."
        : "The manager asked for meeting-room laptop access. I would check the setup again.",
    });
  }
  add("complete");
  return { task, commands };
}
