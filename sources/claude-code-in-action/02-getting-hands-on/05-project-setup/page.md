# Project setup

## Project setup

Working with Claude Code is more interesting if you have a project to work with.

I've put together a small project to explore with Claude Code. It is the same UI generation app shown in a previous video. **Note:** you don't have to run this project. You can always follow along with the remainder of the course with your own code base if you wish!

**Setup**

This project requires a small amount of setup:

- 
Ensure you have Node JS installed locally. [Link to installation directions](https://nodejs.org/en/download).

- 
Download the zip file called `uigen.zip` attached to this lecture and extract it

- 
In the project directory, run `npm run setup` to install dependencies and set up a local SQLite database

- 
**Optional: **this project uses Claude through the Anthropic API to generate UI components. If you want to fully test out the app, you will need to provide an API key to access the Anthropic API. *This is optional. If no API key is provided, the app will still generate some static fake code. *Here's how you can set the api key:

Get an Anthropic API key at [https://console.anthropic.com/](https://console.anthropic.com/)

- 
Place your API key in the `.env` file.

- 
Start the project by running `npm run dev`

#### 
Downloads

- 
                                            
                                            [
                                                
uigen.zip

                                            ](https://cc.sj-cdn.net/instructor/4hdejjwplbrm-anthropic/assets/1769622681/uigen.zip?response-content-disposition=attachment&Expires=1773945185&Signature=P9HrTqSEJQ27QYXdXxpdpAcNwd0rOqodvMp7wcQNyB2Cw47mLzMrU~5kIw-sGW6olcjJiBByBtGCPfQdbVjeC0gVxNjjC96KVUcCMFruH0tZnxMf9EoQflZ7N-t-XhuVeDGnY~x0zoMnwkmYM~rpiE7Sro8lfM-qjHj1~CwSbzjfz3n8CutF1KHUP-BCrXgBgTSOqa5-FPt20zU6~XEMGh~miOYiJOgv2HJ-vxrfOlAmp0IQN3SpuYBGQIdFs3wcA4zSgCq0ZdH8TcFi91mIXAk2PhJ1la17t0MKd5B1-36di7MoJmVsPYEchwZ2-fDMGnbLfyoQ2p4K9EtWC3BwAA__&Key-Pair-Id=APKAI3B7HFD2VYJQK4MQ)
