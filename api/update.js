
export default async function handler(req, res) {

  if (req.method !== 'POST') {
    return res.status(405).json({
      message: 'Method not allowed'
    });
  }

  try {

    const { whatsapp } = req.body;

    if (!whatsapp || typeof whatsapp !== 'string') {
      return res.status(400).json({
        message: 'Please provide a valid WhatsApp link'
      });
    }

    const GITHUB_USERNAME = 'bizmedia1';
    const REPO_NAME = 'myles-meta';
    const FILE_PATH = 'config.json';

    const TOKEN = process.env.GITHUB_TOKEN;

    if (!TOKEN) {
      throw new Error('GitHub token is not configured');
    }

    const FILE_URL =
      `https://api.github.com/repos/${GITHUB_USERNAME}/${REPO_NAME}/contents/${FILE_PATH}`;

    // GET CURRENT FILE

    const currentFile = await fetch(FILE_URL, {
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: 'application/vnd.github+json'
      }
    });

    if (!currentFile.ok) {
      const error = await currentFile.json();

      return res.status(currentFile.status).json({
        message: error.message || 'Could not retrieve GitHub file'
      });
    }

    const fileData = await currentFile.json();

    // NEW CONTENT

    const updatedContent = {
      whatsapp: whatsapp.trim()
    };

    // ENCODE

    const encodedContent = Buffer.from(
      JSON.stringify(updatedContent, null, 2)
    ).toString('base64');

    // UPDATE FILE

    const update = await fetch(FILE_URL, {

      method: 'PUT',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${TOKEN}`,
        Accept: 'application/vnd.github+json'
      },

      body: JSON.stringify({
        message: 'Updated WhatsApp link',
        content: encodedContent,
        sha: fileData.sha
      })

    });

    if (!update.ok) {

      const error = await update.json();

      return res.status(400).json({
        message: error.message || 'GitHub update failed'
      });

    }

    const updateResult = await update.json();

    // RETURN CONFIRMED SAVED VALUE

    return res.status(200).json({

      success: true,

      whatsapp: updatedContent.whatsapp,

      message: 'WhatsApp link updated successfully',

      sha: updateResult.content?.sha || null

    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }

}
