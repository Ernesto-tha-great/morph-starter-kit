#!/usr/bin/env node

const fs = require("fs-extra");
const path = require("path");
const chalk = require("chalk");
const inquirer = require("inquirer");
const { execSync } = require("child_process");

async function main() {
  console.log(chalk.blue("Welcome to the Morph App Creator!"));
  console.log(chalk.blue("Let's create your new project."));

  const questions = [
    {
      type: "input",
      name: "projectName",
      message: "What is the name of your project?",
      default: "my-morph-app",
    },
  ];

  const answers = await inquirer.prompt(questions);

  const template = "basic";

  const projectPath = path.join(process.cwd(), answers.projectName);
  const templatePath = path.join(__dirname, `template-${template}`);

  console.log(
    chalk.yellow(
      `Creating a new Morph app in ${projectPath} using the morph starter kit`
    )
  );

  if (!fs.existsSync(projectPath)) {
    fs.mkdirSync(projectPath, { recursive: true });
  }

  console.log(chalk.yellow("Copying template files..."));
  await fs.copy(templatePath, projectPath, {
    filter: (src) => {
      const relativePath = path.relative(templatePath, src);
      return (
        !relativePath.includes("node_modules") &&
        !relativePath.includes(".git") &&
        !relativePath.includes("cache") &&
        !relativePath.includes("artifacts") &&
        !relativePath.includes("out") &&
        !relativePath.includes(".next")
      );
    },
  });

  console.log(chalk.yellow("Setting up Git repository..."));
  try {
    execSync("git init", { cwd: projectPath, stdio: "ignore" });

    const foundryLibPath = path.join(projectPath, "contracts/foundry/lib");
    const ozContractsPath = path.join(foundryLibPath, "openzeppelin-contracts");
    const forgeStdPath = path.join(foundryLibPath, "forge-std");

    fs.mkdirSync(foundryLibPath, { recursive: true });
    fs.mkdirSync(ozContractsPath, { recursive: true });
    fs.mkdirSync(forgeStdPath, { recursive: true });

    fs.writeFileSync(path.join(ozContractsPath, ".gitkeep"), "");
    fs.writeFileSync(path.join(forgeStdPath, ".gitkeep"), "");

    execSync("git add .", { cwd: projectPath, stdio: "ignore" });
    execSync('git commit -m "Initial commit"', {
      cwd: projectPath,
      stdio: "ignore",
    });

    console.log(
      chalk.yellow("\nTo add the required submodules, run these commands:")
    );
    console.log(chalk.cyan(`cd ${answers.projectName}`));
    console.log(
      chalk.cyan(
        "git submodule add https://github.com/OpenZeppelin/openzeppelin-contracts.git contracts/foundry/lib/openzeppelin-contracts"
      )
    );
    console.log(
      chalk.cyan(
        "git submodule add https://github.com/foundry-rs/forge-std contracts/foundry/lib/forge-std"
      )
    );
  } catch (error) {
    console.error(chalk.red("Error setting up Git repository:"), error);
  }

  console.log(chalk.cyan("\nSuccessfully created your Morph app!"));

  console.log(
    chalk.green(
      "Refer to the README.md files in each directory for more information on how to use and develop your app."
    )
  );
}

main().catch((error) => {
  console.error(chalk.red("An error occurred:"), error);
  process.exitCode = 1;
});
