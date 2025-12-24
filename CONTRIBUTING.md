# Contributing to AutoInsight AI

First off, thank you for considering contributing to AutoInsight AI! It's people like you that make this project better.

## 🤝 How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps to reproduce the problem**
- **Provide specific examples** (sample datasets, screenshots, etc.)
- **Describe the behavior you observed** and what you expected to see
- **Include your environment details** (OS, Python version, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful** to most users
- **List some examples** of how it would be used

### Pull Requests

1. **Fork the repo** and create your branch from `main`
2. **Make your changes** following the code style guidelines below
3. **Test your changes** thoroughly
4. **Update documentation** if needed
5. **Commit with clear messages** following our commit guidelines
6. **Push to your fork** and submit a pull request

## 🔧 Development Setup

### Backend Development

```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend Development

```bash
cd frontend
bun install  # or npm install
bun run dev  # or npm run dev
```

## 📝 Code Style Guidelines

### Python (Backend)

- Follow [PEP 8](https://pep8.org/) style guide
- Use type hints where appropriate
- Write docstrings for functions and classes
- Keep functions focused and single-purpose
- Maximum line length: 88 characters (Black formatter standard)

Example:
```python
def process_data(df: pd.DataFrame, target_col: Optional[str] = None) -> Dict[str, Any]:
    """
    Process the input DataFrame and return insights.
    
    Args:
        df: Input DataFrame to process
        target_col: Optional target column for supervised learning
        
    Returns:
        Dictionary containing processed results and insights
    """
    # Implementation here
    pass
```

### TypeScript/React (Frontend)

- Use functional components with hooks
- Follow the existing component structure
- Use TypeScript types/interfaces
- Keep components small and reusable
- Use Tailwind CSS for styling

Example:
```typescript
interface MetricCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon }) => {
  return (
    <div className="p-4 border rounded-lg">
      {/* Component implementation */}
    </div>
  );
};
```

## 📋 Commit Message Guidelines

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

Examples:
```
feat: add PDF export functionality
fix: resolve data cleaning issue with null values
docs: update installation instructions
refactor: simplify ML model selection logic
```

## 🧪 Testing

### Backend Testing

```bash
# Run tests (when available)
pytest tests/

# Check code style
black --check backend/
flake8 backend/
```

### Frontend Testing

```bash
# Run tests
bun test  # or npm test

# Lint check
bun run lint  # or npm run lint
```

## 📚 Documentation

- Update README.md if you change functionality
- Add comments for complex logic
- Update API documentation for new endpoints
- Create/update markdown files for major features

## 🎯 Areas for Contribution

Here are some areas where we'd love contributions:

### Backend
- [ ] Add more ML models (XGBoost, LightGBM)
- [ ] Implement time series analysis
- [ ] Add data validation improvements
- [ ] Create comprehensive test suite
- [ ] Improve error handling

### Frontend
- [ ] Add more visualization types
- [ ] Improve mobile responsiveness
- [ ] Add dark mode support
- [ ] Create loading skeletons
- [ ] Add internationalization (i18n)

### Documentation
- [ ] Add video tutorials
- [ ] Create example notebooks
- [ ] Write blog posts about features
- [ ] Add architecture diagrams
- [ ] Create troubleshooting guide

### Infrastructure
- [ ] Add Docker support
- [ ] Create CI/CD pipeline
- [ ] Add automated testing
- [ ] Set up code coverage tracking

## 🚫 What NOT to Contribute

- Breaking changes without discussion
- Code that doesn't follow style guidelines
- Features that conflict with project goals
- Large refactors without prior approval
- Proprietary or copyrighted code

## 💬 Getting Help

- **GitHub Discussions**: For questions and discussions
- **GitHub Issues**: For bug reports and feature requests
- **Email**: For private inquiries

## 📜 Code of Conduct

### Our Pledge

We are committed to providing a welcoming and inspiring community for all.

### Our Standards

- **Be respectful** of differing viewpoints
- **Be collaborative** and open to feedback
- **Be inclusive** and welcoming to newcomers
- **Focus on what's best** for the community
- **Show empathy** towards other community members

### Unacceptable Behavior

- Harassment, discrimination, or offensive comments
- Personal attacks or trolling
- Publishing private information
- Spam or excessive self-promotion

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🎉 Recognition

Contributors will be:
- Listed in the README.md
- Mentioned in release notes
- Credited in documentation

Thank you for contributing to AutoInsight AI! 🚀
